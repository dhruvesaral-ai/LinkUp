import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { MOCK_CREATORS, type DiscoverCreator } from '../data/mockCreators';
import { useProfileContext } from './ProfileContext';
import type { Gender } from '../types';

export const APP_VERSION = '2.4.0';

export const ALL_PROFILE_LANGUAGES = [
  'Hindi',
  'English',
  'Punjabi',
  'Marathi',
  'Gujarati',
  'Bengali',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Urdu',
];

export const POPULAR_CITIES = [
  'Bengaluru, Karnataka',
  'Mumbai, Maharashtra',
  'Delhi NCR',
  'Hyderabad, Telangana',
  'Pune, Maharashtra',
  'Chennai, Tamil Nadu',
  'Kolkata, West Bengal',
  'Jaipur, Rajasthan',
];

export type BlockedCreatorEntry = {
  creatorId: string;
  creator: DiscoverCreator;
  blockedDateLabel: string;
};

export type PrivacySettingsState = {
  showOnlineStatus: boolean;
  showLastSeen: boolean;
  allowIncomingVoiceCalls: boolean;
  allowIncomingVideoCalls: boolean;
  showReadReceipts: boolean;
};

type ProfileOverrides = {
  displayName?: string;
  gender?: Gender;
  avatarUri?: string | null;
  city?: string;
  shortBio?: string;
  languages?: string[];
};

const kabir = MOCK_CREATORS[3];
const aarav = MOCK_CREATORS[1];

const INITIAL_BLOCKED: BlockedCreatorEntry[] = [
  {
    creatorId: kabir.id,
    creator: kabir,
    blockedDateLabel: 'Blocked 18 Nov 2026',
  },
  {
    creatorId: aarav.id,
    creator: aarav,
    blockedDateLabel: 'Blocked 02 Oct 2026',
  },
];

const INITIAL_PRIVACY: PrivacySettingsState = {
  showOnlineStatus: true,
  showLastSeen: false,
  allowIncomingVoiceCalls: true,
  allowIncomingVideoCalls: true,
  showReadReceipts: true,
};

const DEFAULT_FALLBACK_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrAfYcU2_f4CRLMEbhRNwSGEFhqlNd1OiAZZgMP5w8oB4EmUgPzZR3qX2trfDxe9LSK8XAo1eTqlWnLPpcfhUknSXEkFCy2sw8d8DGjzg0WloI7DtOcSjye7LIqrUVYZMf-dlzi7nlJMoAtMra8zeL8oK8Lui8VK6HSRN-iMSetMA4SYWAz882MYq0oS8f6oTAy2983plBtfr-ZImr5sRrsFaX2Y_KTDv7TsMHXK0O4ZPdHRXzA';

type ProfileSettingsContextValue = {
  displayName: string;
  gender: Gender;
  dateOfBirth: string;
  avatarUri: string | undefined;
  city: string;
  languages: string[];
  shortBio: string;
  email: string;
  memberSinceLabel: string;
  favouriteCreatorIds: string[];
  blockedAccounts: BlockedCreatorEntry[];
  privacy: PrivacySettingsState;
  updateProfileFields: (patch: ProfileOverrides) => void;
  toggleFavourite: (creatorId: string) => void;
  isFavourite: (creatorId: string) => boolean;
  unblockAccount: (creatorId: string) => void;
  blockCreatorAccount: (creator: DiscoverCreator) => void;
  togglePrivacy: (key: keyof PrivacySettingsState) => void;
};

const ProfileSettingsContext =
  createContext<ProfileSettingsContextValue | null>(null);

/** Holds consumer profile edits, languages, city, favourites, privacy toggles, and blocked accounts. */
export function ProfileSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, account } = useProfileContext();
  const [overrides, setOverrides] = useState<ProfileOverrides>({});
  const [favouriteCreatorIds, setFavouriteCreatorIds] = useState<string[]>([
    MOCK_CREATORS[0].id,
    MOCK_CREATORS[2].id,
  ]);
  const [blockedAccounts, setBlockedAccounts] =
    useState<BlockedCreatorEntry[]>(INITIAL_BLOCKED);
  const [privacy, setPrivacy] = useState<PrivacySettingsState>(INITIAL_PRIVACY);

  const displayName =
    overrides.displayName ?? profile?.displayName ?? 'Rohan Kapoor';
  const gender: Gender = overrides.gender ?? profile?.gender ?? 'man';
  const dateOfBirth = profile?.dateOfBirth ?? '1998-05-12';
  const avatarUri =
    overrides.avatarUri === null
      ? undefined
      : overrides.avatarUri ?? profile?.avatarUri ?? DEFAULT_FALLBACK_AVATAR;
  const city = overrides.city ?? 'Bengaluru, Karnataka';
  const languages = useMemo(
    () =>
      overrides.languages ??
      profile?.languages ?? ['English', 'Hindi', 'Kannada'],
    [overrides.languages, profile?.languages],
  );
  const shortBio =
    overrides.shortBio ??
    (profile?.vibe?.trim()
      ? profile.vibe
      : 'Product designer who loves filter coffee, indie music, and thoughtful late-evening chats.');

  const email = 'rohan.kapoor@gmail.com';
  const memberSinceLabel = useMemo(() => {
    const raw = profile?.createdAt ?? account?.createdAt;
    if (!raw) return '14 August 2024';
    const d = new Date(raw);
    return Number.isNaN(d.getTime())
      ? '14 August 2024'
      : d.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
  }, [account?.createdAt, profile?.createdAt]);

  const updateProfileFields = useCallback((patch: ProfileOverrides) => {
    setOverrides(prev => ({ ...prev, ...patch }));
  }, []);

  const toggleFavourite = useCallback((creatorId: string) => {
    setFavouriteCreatorIds(prev =>
      prev.includes(creatorId)
        ? prev.filter(id => id !== creatorId)
        : [...prev, creatorId],
    );
  }, []);

  const isFavourite = useCallback(
    (creatorId: string) => favouriteCreatorIds.includes(creatorId),
    [favouriteCreatorIds],
  );

  const unblockAccount = useCallback((creatorId: string) => {
    setBlockedAccounts(prev =>
      prev.filter(item => item.creatorId !== creatorId),
    );
  }, []);

  const blockCreatorAccount = useCallback((creator: DiscoverCreator) => {
    const todayLabel = `Blocked ${new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`;
    setBlockedAccounts(prev => {
      if (prev.some(item => item.creatorId === creator.id)) return prev;
      return [{ creatorId: creator.id, creator, blockedDateLabel: todayLabel }, ...prev];
    });
  }, []);

  const togglePrivacy = useCallback((key: keyof PrivacySettingsState) => {
    setPrivacy(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <ProfileSettingsContext.Provider
      value={{
        displayName,
        gender,
        dateOfBirth,
        avatarUri,
        city,
        languages,
        shortBio,
        email,
        memberSinceLabel,
        favouriteCreatorIds,
        blockedAccounts,
        privacy,
        updateProfileFields,
        toggleFavourite,
        isFavourite,
        unblockAccount,
        blockCreatorAccount,
        togglePrivacy,
      }}>
      {children}
    </ProfileSettingsContext.Provider>
  );
}

export function useProfileSettings() {
  const ctx = useContext(ProfileSettingsContext);
  if (!ctx) {
    throw new Error('useProfileSettings requires ProfileSettingsProvider');
  }
  return ctx;
}
