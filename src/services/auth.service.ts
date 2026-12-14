import * as Keychain from 'react-native-keychain';
import type { Account } from './account.service';
import { ApiError, apiMethods, createApiMethods, request } from './api-method';

type Tokens = {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: string;
  refreshExpiresAt: string;
};

const keychainService = 'com.vibelo.session';

export class AuthService {
  private tokens: Tokens | null = null;
  private refreshing: Promise<Tokens> | null = null;
  private sessionGeneration = 0;
  private readonly sessionListeners = new Set<() => void>();
  private readonly beforeSignOutListeners = new Set<() => Promise<void>>();

  readonly http = createApiMethods(
    async <T>(...args: Parameters<typeof request>): Promise<T> => {
      const [path, method, body] = args;
      const token = await this.accessToken();
      try {
        return await request<T>(path, method, body, token);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        const next = await this.refreshAccess(token);
        return request<T>(path, method, body, next.accessToken);
      }
    },
  );

  googleConfig() {
    return apiMethods.get<{
      webClientId: string | null;
      iosClientId: string | null;
    }>('/api/auth/config');
  }

  async exchangeGoogleToken(idToken: string) {
    const { user, ...next } = await apiMethods.post<Tokens & { user: Account }>(
      '/api/auth/google',
      { idToken },
    );
    await this.storeTokens(next);
    return user;
  }

  requestCreatorOtp(phone: string) {
    return apiMethods.post<{ challengeId: string; retryAfterSeconds: number }>(
      '/api/auth/creator/otp', { phone },
    );
  }

  async verifyCreatorOtp(phone: string, challengeId: string, code: string) {
    const { user, ...next } = await apiMethods.post<Tokens & { user: Account }>(
      '/api/auth/creator/verify', { phone, challengeId, code },
    );
    await this.storeTokens(next);
    return user;
  }

  async restoreSession() {
    if (!this.tokens) {
      const credential = await Keychain.getGenericPassword({
        service: keychainService,
      });
      if (!credential) return false;
      this.tokens = JSON.parse(credential.password) as Tokens;
    }
    return true;
  }

  async signOut() {
    await this.refreshing?.catch(() => undefined);
    await Promise.allSettled(
      [...this.beforeSignOutListeners].map(listener => listener()),
    );
    const token = this.tokens?.refreshToken;
    try {
      if (token) {
        await apiMethods.post<void>('/api/auth/logout', {
          refreshToken: token,
        });
      }
    } finally {
      await this.clearSession();
    }
  }

  onBeforeSignOut(listener: () => Promise<void>) {
    this.beforeSignOutListeners.add(listener);
    return () => {
      this.beforeSignOutListeners.delete(listener);
    };
  }

  onSessionLost(listener: () => void) {
    this.sessionListeners.add(listener);
    return () => {
      this.sessionListeners.delete(listener);
    };
  }

  async accessToken() {
    if (
      this.tokens &&
      Date.parse(this.tokens.accessExpiresAt) > Date.now() + 15_000
    ) {
      return this.tokens.accessToken;
    }
    return (await this.refreshAccess()).accessToken;
  }

  private async storeTokens(next: Tokens) {
    const stored = await Keychain.setGenericPassword(
      'session',
      JSON.stringify(next),
      { service: keychainService },
    );
    if (!stored) throw new Error('Could not save your session securely.');
    this.tokens = next;
  }

  private async clearSession() {
    this.sessionGeneration++;
    this.tokens = null;
    try {
      await Keychain.resetGenericPassword({ service: keychainService });
    } finally {
      this.sessionListeners.forEach(listener => listener());
    }
  }

  private async refreshAccess(rejected?: string): Promise<Tokens> {
    if (rejected && this.tokens && this.tokens.accessToken !== rejected)
      return this.tokens;
    if (this.refreshing) return this.refreshing;
    if (!this.tokens) throw new ApiError(401, 'Sign in again to continue.');

    const generation = this.sessionGeneration;
    this.refreshing = apiMethods
      .post<Tokens>('/api/auth/refresh', {
        refreshToken: this.tokens.refreshToken,
      })
      .then(async next => {
        if (generation !== this.sessionGeneration) {
          throw new ApiError(401, 'You signed out.');
        }
        await this.storeTokens(next);
        return next;
      })
      .catch(async error => {
        if (
          generation === this.sessionGeneration &&
          error instanceof ApiError &&
          error.status === 401
        ) {
          await this.clearSession();
        }
        throw error;
      })
      .finally(() => {
        this.refreshing = null;
      });
    return this.refreshing;
  }
}

export const authService = new AuthService();
