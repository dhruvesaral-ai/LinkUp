import type { OnboardingStep } from '../navigation/onboardingTypes';
import type { UserLocation } from '../types';
import { authService } from './auth.service';

export type BankDetailsSummary = {
  accountHolderName: string;
  accountNumberMasked: string;
  ifsc: string;
  bankName: string | null;
};

export type CreatorProfile = {
  isActive: boolean;
  upiId: string | null;
  bankDetails: BankDetailsSummary | null;
};

export type UpdateCreatorPayload = {
  isActive: boolean;
  upiId?: string | null;
  bankDetails?: {
    accountHolderName: string;
    accountNumber: string;
    ifsc: string;
    bankName?: string | null;
  } | null;
};

type Gender = 'WOMAN' | 'MAN' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY';

export type Account = {
  id: string;
  displayName: string | null;
  dateOfBirth: string | null;
  gender: Gender | null;
  avatarUrl: string | null;
  vibe: string | null;
  email: string | null;
  city: string | null;
  shortBio: string | null;
  languages: string[];
  location: UserLocation | null;
  onboardingStep: OnboardingStep;
  onboardingCompletedAt: string | null;
  createdAt: string;
  creatorProfile: CreatorProfile | null;
};

export type Person = Pick<Account, 'id' | 'displayName' | 'avatarUrl' | 'vibe'> & {
  hasMessaged: boolean;
};

export type DiscoveryCreator = Pick<
  Account,
  'id' | 'displayName' | 'avatarUrl' | 'shortBio' | 'languages' | 'vibe'
> & {
  age: number | null;
  creatorSince: string;
  isOnline: boolean;
  isVerified: boolean;
  photoUrls: string[];
  voiceSampleUrl: string | null;
};

type ProfilePatch = Partial<
  Pick<Account, 'displayName' | 'dateOfBirth' | 'gender' | 'avatarUrl' | 'vibe' | 'city' | 'shortBio' | 'languages' | 'location'>
> & { completeOnboarding?: boolean; onboardingStep?: OnboardingStep };

export class AccountService {
  async restoreAccount() {
    if (!(await authService.restoreSession())) return null;
    return (await this.me()).user;
  }

  me() {
    return authService.http.get<{ user: Account }>('/api/me');
  }

  updateMe(body: ProfilePatch) {
    return authService.http.patch<{ user: Account }>('/api/me', body);
  }

  async uploadAvatar(uri: string) {
    const form = new FormData();
    form.append('file', { uri, name: 'avatar', type: 'application/octet-stream' });
    return (await authService.http.post<{ avatarUrl: string }>('/api/me/avatar', form)).avatarUrl;
  }

  updateCreator(body: UpdateCreatorPayload) {
    return authService.http.put<{ creatorProfile: CreatorProfile }>(
      '/api/me/creator',
      body,
    );
  }

  people(creatorsOnly = false) {
    return authService.http.get<{ people: Person[] }>(
      `/api/people?creators=${creatorsOnly}`,
    );
  }

  discoveryCreators(creatorId?: string) {
    const query = creatorId ? '?creatorId=' + encodeURIComponent(creatorId) : '';
    return authService.http.get<{ creators: DiscoveryCreator[] }>(
      '/api/discovery/creators' + query,
    );
  }

}

export const accountService = new AccountService();
