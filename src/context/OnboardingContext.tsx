import React, { createContext, useContext, useMemo, useState } from 'react';
import { Gender, OnboardingDraft } from '../types';

const emptyDraft: OnboardingDraft = {
  signedInWithGoogle: false,
  location: undefined,
  locationSkipped: false,
  gender: 'woman',
  displayName: '',
  dateOfBirth: '1999-08-14',
  avatarUri: undefined,
  languages: ['English', 'Hindi'],
};

type Ctx = {
  draft: OnboardingDraft;
  setSignedIn: () => void;
  setGender: (gender: Gender) => void;
  patchDraft: (patch: Partial<OnboardingDraft>) => void;
  resetDraft: () => void;
};

const OnboardingContext = createContext<Ctx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>(emptyDraft);

  const value = useMemo<Ctx>(
    () => ({
      draft,
      setSignedIn: () =>
        setDraft(current => ({ ...current, signedInWithGoogle: true })),
      setGender: gender => setDraft(current => ({ ...current, gender })),
      patchDraft: patch => setDraft(current => ({ ...current, ...patch })),
      resetDraft: () => setDraft(emptyDraft),
    }),
    [draft],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error('useOnboarding requires OnboardingProvider');
  }
  return ctx;
}