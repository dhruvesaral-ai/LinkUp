import type { DiscoverCreator } from '../data/mockCreators';
import type { DiscoveryCreator } from '../services/account.service';

export function toCreatorProfile(creator: DiscoveryCreator): DiscoverCreator {
  const fullName = creator.displayName?.trim() || 'Creator';
  return {
    id: creator.id,
    firstName: fullName.split(/\s+/)[0],
    fullName,
    age: creator.age ?? 0,
    isVerified: creator.isVerified,
    status: creator.isOnline ? 'online' : 'offline',
    languages: creator.languages,
    interests: [],
    bio: creator.shortBio ?? creator.vibe ?? '',
    voiceIntroDuration: '',
    photos: creator.photoUrls?.length
      ? creator.photoUrls
      : creator.avatarUrl
      ? [creator.avatarUrl]
      : [],
    rates: {
      chatCoins: 0,
      voiceCoinsPerMin: 0,
      videoCoinsPerMin: 0,
      photoCoins: 0,
    },
    quickAction: 'chat',
    section: creator.isOnline ? 'available' : 'recommended',
  };
}
