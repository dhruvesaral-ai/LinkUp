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
  onboardingCompletedAt: string | null;
  createdAt: string;
  creatorProfile: CreatorProfile | null;
};

export type Person = Pick<Account, 'id' | 'displayName' | 'avatarUrl' | 'vibe'> & {
  hasMessaged: boolean;
};

type ProfilePatch = Partial<
  Pick<Account, 'displayName' | 'dateOfBirth' | 'gender' | 'avatarUrl' | 'vibe'>
> & { completeOnboarding?: boolean };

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
}

export const accountService = new AccountService();
