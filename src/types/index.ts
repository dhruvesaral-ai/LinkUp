export type Gender = 'woman' | 'man' | 'non-binary' | 'prefer-not-to-say';

export type UserLocation = {
  latitude: number;
  longitude: number;
  updatedAt: string;
};

export type OnboardingDraft = {
  signedInWithGoogle: boolean;
  location?: UserLocation;
  locationSkipped: boolean;
  gender: Gender | null;
  displayName: string;
  dateOfBirth: string;
  avatarUri?: string;
};

export type CreatorBankDetails = {
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
  bankName?: string;
};

export type UserProfile = {
  displayName: string;
  vibe: string;
  gender: Gender;
  dateOfBirth: string;
  avatarUri?: string;
  location?: UserLocation;
  createdAt: string;
  creatorActive?: boolean;
  creatorTagline?: string;
  creatorBank?: CreatorBankDetails;
  /** Lifetime creator earnings (INR, stub). */
  creatorEarningsInr?: number;
};

export type CreatorListing = {
  id: string;
  name: string;
  dateOfBirth: string;
  gender: Gender;
  avatarUri: string;
  tagline: string;
  hourlyChatInr: number;
  vibe?: string;
};

export type NearbyPerson = {
  id: string;
  name: string;
  dateOfBirth: string;
  gender: Gender;
  avatarUri: string;
  vibe: string;
  distanceLabel: string;
  mutualInterest: string;
  creatorActive?: boolean;
  creatorTagline?: string;
};

export type ChatPreview = {
  id: string;
  peerId: string;
  peerName: string;
  peerAvatarUri?: string;
  peerDateOfBirth?: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
};

export type ChatMessage = {
  id: string;
  fromMe: boolean;
  sentAt: string;
  kind: 'text' | 'image';
  body?: string;
  imageUri?: string;
};

export type CallLogItem = {
  id: string;
  peerId: string;
  peerName: string;
  peerAvatarUri?: string;
  peerDateOfBirth?: string;
  kind: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  when: string;
};