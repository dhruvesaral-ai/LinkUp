import { CREATOR } from '../constants/creator';
import { CreatorListing, NearbyPerson, UserProfile } from '../types';

export function hasCreatorBank(profile: UserProfile): boolean {
  const bank = profile.creatorBank;
  if (!bank) {
    return false;
  }
  return (
    bank.accountHolderName.trim().length >= 2 &&
    bank.accountNumber.trim().length >= 8 &&
    bank.ifsc.trim().length >= 8
  );
}

export function isCreatorListedOnHome(profile: UserProfile): boolean {
  return !!profile.creatorActive && hasCreatorBank(profile);
}

export function maskAccountNumber(accountNumber: string): string {
  const digits = accountNumber.replace(/\s/g, '');
  if (digits.length <= 4) {
    return digits;
  }
  return `•••• ${digits.slice(-4)}`;
}

export function isNearbyCreator(person: NearbyPerson): boolean {
  return !!person.creatorActive;
}

export function nearbyToHomeListing(person: NearbyPerson): CreatorListing {
  return {
    id: person.id,
    name: person.name,
    dateOfBirth: person.dateOfBirth,
    gender: person.gender,
    avatarUri: person.avatarUri,
    tagline: person.vibe,
    hourlyChatInr: CREATOR.chatHourlyInr,
    vibe: `${person.distanceLabel} · Both into ${person.mutualInterest}`,
  };
}

export function nearbyToCreatorListing(person: NearbyPerson): CreatorListing {
  return {
    id: person.id,
    name: person.name,
    dateOfBirth: person.dateOfBirth,
    gender: person.gender,
    avatarUri: person.avatarUri,
    tagline:
      person.creatorTagline?.trim() ||
      `Both into ${person.mutualInterest}`,
    hourlyChatInr: CREATOR.chatHourlyInr,
    vibe: `${person.distanceLabel} · ${person.vibe}`,
  };
}

export function profileToCreatorListing(profile: UserProfile): CreatorListing {
  return {
    id: CREATOR.localCreatorId,
    name: profile.displayName,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    avatarUri: profile.avatarUri ?? '',
    tagline: profile.creatorTagline?.trim() || profile.vibe || 'Open for paid chat',
    hourlyChatInr: CREATOR.chatHourlyInr,
    vibe: profile.vibe,
  };
}