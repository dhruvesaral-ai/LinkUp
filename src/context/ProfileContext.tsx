import React, { createContext, useContext } from 'react';
import { useProfile } from '../hooks/useProfile';
type Ctx = ReturnType<typeof useProfile>;

const ProfileContext = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const value = useProfile();
  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfileContext() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfileContext requires ProfileProvider');
  }
  return ctx;
}
