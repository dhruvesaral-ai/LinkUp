import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useOnboarding } from '../context/OnboardingContext';
import { useProfileContext } from '../context/ProfileContext';
import type { OnboardingStackParamList, OnboardingStep } from '../navigation/onboardingTypes';
import type { OnboardingDraft } from '../types';

export function useOnboardingStep(navigation: Pick<NativeStackNavigationProp<OnboardingStackParamList>, 'navigate' | 'isFocused'>) {
  const { draft, patchDraft } = useOnboarding();
  const { saveOnboardingStep } = useProfileContext();
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);

  const advance = async (step: OnboardingStep, patch: Partial<OnboardingDraft>) => {
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    try {
      if (draft.signedInWithGoogle) {
        const user = await saveOnboardingStep(step, patch);
        if ('avatarUri' in patch) {
          patchDraft({ ...patch, avatarUri: user.avatarUrl ?? undefined });
        } else {
          patchDraft(patch);
        }
      } else {
        patchDraft(patch);
      }
      if (navigation.isFocused()) navigation.navigate(step);
    } catch (error) {
      if (navigation.isFocused()) {
        Alert.alert('Could not save this step', error instanceof Error ? error.message : 'Try again shortly.');
      }
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return { advance, saving };
}
