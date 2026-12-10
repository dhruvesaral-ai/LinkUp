export type Gender =
  | 'woman'
  | 'man'
  | 'non-binary'
  | 'other'
  | 'prefer-not-to-say';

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
  languages: string[];
};

export type CreatorBankSummary = {
  accountHolderName: string;
  accountNumberMasked: string;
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
  languages?: string[];
  city?: string;
  shortBio?: string;
  createdAt: string;
  creatorActive?: boolean;
  creatorUpiId?: string;
  creatorBank?: CreatorBankSummary;
  /** Lifetime creator earnings (INR, stub). */
  creatorEarningsInr?: number;
};

export type ChatMessage = {
  id: string;
  fromMe: boolean;
  sentAt: string;
  kind: 'text' | 'image';
  body?: string;
  imageUri?: string;
};