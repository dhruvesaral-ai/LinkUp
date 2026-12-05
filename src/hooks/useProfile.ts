import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../storage/keys';
import { UserProfile } from '../types';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.profile);
      setProfile(raw ? (JSON.parse(raw) as UserProfile) : null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveProfile = useCallback(
    async (next: UserProfile) => {
      await AsyncStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(next));
      setProfile(next);
    },
    [],
  );

  const clearProfile = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.profile);
    setProfile(null);
  }, []);

  return { profile, loading, refresh, saveProfile, clearProfile };
}