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

export type CreatorMedia = Pick<DiscoveryCreator, 'photoUrls' | 'voiceSampleUrl'>;

const creatorMediaPath = '/api/me/creator/media';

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

  discoveryCreators() {
    return authService.http.get<{ creators: DiscoveryCreator[] }>(
      '/api/discovery/creators',
    );
  }

  creatorMedia() {
    return authService.http.get<{ media: CreatorMedia }>(creatorMediaPath);
  }

  saveCreatorPhotos(previousPhotoUrls: string[], photoUrls: string[]) {
    return authService.http.put<{ media: CreatorMedia }>(creatorMediaPath, { previousPhotoUrls, photoUrls });
  }

  uploadCreatorPhoto(uri: string) {
    const form = new FormData();
    form.append('file', { uri, name: 'photo.jpg', type: 'application/octet-stream' });
    return authService.http.post<{ media: CreatorMedia }>(creatorMediaPath + '/photos', form);
  }

  uploadCreatorVoice(file: { uri: string; name: string; type: string }) {
    const form = new FormData();
    form.append('file', file);
    return authService.http.post<{ media: CreatorMedia }>(creatorMediaPath + '/voice', form);
  }

  removeCreatorVoice() {
    return authService.http.delete<{ media: CreatorMedia }>(creatorMediaPath + '/voice');
  }
}

export const accountService = new AccountService();
