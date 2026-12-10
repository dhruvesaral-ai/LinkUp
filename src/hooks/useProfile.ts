import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import {
  accountService,
  type Account,
  type UpdateCreatorPayload,
} from '../services/account.service';
import { authService } from '../services/auth.service';
import type { Gender, OnboardingDraft, UserProfile } from '../types';
import type { OnboardingStep } from '../navigation/onboardingTypes';
import { STORAGE_KEYS } from '../storage/keys';

const genders = {
  woman: 'WOMAN',
  man: 'MAN',
  'non-binary': 'NON_BINARY',
  other: 'NON_BINARY',
  'prefer-not-to-say': 'PREFER_NOT_TO_SAY',
} as const;
export const fromGender = {
  WOMAN: 'woman',
  MAN: 'man',
  NON_BINARY: 'non-binary',
  PREFER_NOT_TO_SAY: 'prefer-not-to-say',
} as const;
type LocalProfile = Pick<UserProfile, 'avatarUri' | 'location'>;

const resolveAvatar = async (uri: string | null | undefined) =>
  uri && !uri.startsWith('https://') ? accountService.uploadAvatar(uri) : uri;

export function useProfile() {
  const [account, setAccount] = useState<Account | null>(null);
  const [previewProfile, setPreviewProfile] = useState<UserProfile | null>(null);
  const [local, setLocal] = useState<LocalProfile>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const clearProfile = useCallback(async () => {
    setPreviewProfile(null);
    await authService.signOut();
  }, []);

  const acceptAccount = useCallback(async (next: Account | null) => {
    setLocal({});
    if (next) {
      const raw = await AsyncStorage.getItem(
        `${STORAGE_KEYS.profile}:${next.id}`,
      ).catch(() => null);
      if (raw) {
        try {
          setLocal(JSON.parse(raw) as LocalProfile);
        } catch {
          /* Ignore stale device data. */
        }
      }
    }
    setError(undefined);
    setAccount(next);
  }, []);

  const refresh = useCallback(
    async (options?: { soft?: boolean }) => {
      if (!options?.soft) setLoading(true);
      try {
        await acceptAccount(await accountService.restoreAccount());
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'Could not load your account.',
        );
      } finally {
        setLoading(false);
      }
    },
    [acceptAccount],
  );

  useEffect(() => {
    const unsubscribe = authService.onSessionLost(() => {
      void acceptAccount(null);
    });
    void refresh();
    return unsubscribe;
  }, [acceptAccount, refresh]);

  const saveOnboardingStep = useCallback(async (
    step: OnboardingStep,
    patch: Partial<OnboardingDraft>,
  ) => {
    const avatarUrl = 'avatarUri' in patch ? await resolveAvatar(patch.avatarUri ?? null) : undefined;
    const { user } = await accountService.updateMe({
      displayName: patch.displayName?.trim(),
      gender: patch.gender ? genders[patch.gender] : undefined,
      dateOfBirth: patch.dateOfBirth,
      avatarUrl,
      languages: patch.languages,
      location: 'location' in patch ? patch.location ?? null : undefined,
      onboardingStep: step,
    });
    setAccount(current => current?.id === user.id ? user : current);
    return user;
  }, []);

  const finishOnboarding = useCallback(async () => {
    const { user } = await accountService.updateMe({ completeOnboarding: true });
    setAccount(current => current?.id === user.id ? user : current);
  }, []);

  const completePreviewOnboarding = useCallback((next: UserProfile) => {
    setError(undefined);
    setPreviewProfile(next);
  }, []);

  const updateCreator = useCallback(
    async (payload: UpdateCreatorPayload) => {
      if (!account) return;
      const { creatorProfile } = await accountService.updateCreator(payload);
      setAccount(current =>
        current?.id === account.id ? { ...current, creatorProfile } : current,
      );
    },
    [account],
  );

  const updateProfile = useCallback(
    async (patch: Partial<Omit<UserProfile, 'avatarUri'>> & { avatarUri?: string | null }) => {
      if (!account) return;
      const { user } = await accountService.updateMe({
        displayName: patch.displayName,
        gender: patch.gender === undefined ? undefined : genders[patch.gender],
        avatarUrl: await resolveAvatar(patch.avatarUri),
        city: patch.city,
        shortBio: patch.shortBio,
        languages: patch.languages,
        location: patch.location,
      });
      if (patch.avatarUri !== undefined || patch.location !== undefined) {
        const legacy = {
          avatarUri: patch.avatarUri === undefined ? local.avatarUri : undefined,
          location: patch.location === undefined ? local.location : undefined,
        };
        await AsyncStorage.setItem(`${STORAGE_KEYS.profile}:${user.id}`, JSON.stringify(legacy))
          .catch(() => undefined);
        setLocal(legacy);
      }
      setAccount(current => current?.id === user.id ? user : current);
    },
    [account, local],
  );

  const profile: UserProfile | null =
    previewProfile ??
    (account?.onboardingCompletedAt &&
    account.displayName &&
    account.dateOfBirth &&
    account.gender
      ? {
          displayName: account.displayName,
          gender: fromGender[account.gender] as Gender,
          dateOfBirth: account.dateOfBirth.slice(0, 10),
          vibe: account.vibe ?? '',
          avatarUri: account.avatarUrl ?? local.avatarUri,
          location: account.location ?? local.location,
          languages: account.languages,
          city: account.city ?? undefined,
          shortBio: account.shortBio ?? undefined,
          createdAt: account.createdAt,
          creatorActive: account.creatorProfile?.isActive,
          creatorUpiId: account.creatorProfile?.upiId ?? undefined,
          creatorBank: account.creatorProfile?.bankDetails
            ? {
                accountHolderName:
                  account.creatorProfile.bankDetails.accountHolderName,
                accountNumberMasked:
                  account.creatorProfile.bankDetails.accountNumberMasked,
                ifsc: account.creatorProfile.bankDetails.ifsc,
                bankName:
                  account.creatorProfile.bankDetails.bankName ?? undefined,
              }
            : undefined,
        }
      : null);

  return {
    account,
    profile,
    loading,
    error,
    refresh,
    acceptAccount,
    saveOnboardingStep,
    finishOnboarding,
    completePreviewOnboarding,
    updateCreator,
    updateProfile,
    clearProfile,
  };
}
