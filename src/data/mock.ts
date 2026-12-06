import {
  CallLogItem,
  ChatMessage,
  ChatPreview,
  NearbyPerson,
} from '../types';

export const NEARBY: NearbyPerson[] = [
  {
    id: 'p1',
    name: 'Mira',
    dateOfBirth: '1998-04-12',
    gender: 'woman',
    avatarUri: 'https://picsum.photos/seed/linkup-mira/240/240',
    vibe: 'late-night voice notes',
    distanceLabel: 'same building',
    mutualInterest: 'indie playlists',
    creatorActive: true,
    creatorTagline: 'Playlist swaps and late-night voice notes',
  },
  {
    id: 'p2',
    name: 'Jay',
    dateOfBirth: '2000-09-03',
    gender: 'man',
    avatarUri: 'https://picsum.photos/seed/linkup-jay/240/240',
    vibe: 'weekend hikes',
    distanceLabel: 'three blocks',
    mutualInterest: 'film cameras',
    creatorActive: true,
    creatorTagline: 'Trail tips and film-camera finds',
  },
  {
    id: 'p3',
    name: 'Asha',
    dateOfBirth: '1997-01-28',
    gender: 'woman',
    avatarUri: 'https://picsum.photos/seed/linkup-asha/240/240',
    vibe: 'studio pottery',
    distanceLabel: 'across the park',
    mutualInterest: 'open mics',
  },
];

export const CHAT_PREVIEWS: ChatPreview[] = [
  {
    id: 'c1',
    peerId: 'p1',
    peerName: 'Mira',
    peerAvatarUri: NEARBY[0].avatarUri,
    peerDateOfBirth: NEARBY[0].dateOfBirth,
    lastMessage: 'send me that mix when you land',
    updatedAt: '2026-12-05T18:10:00',
    unread: 2,
  },
  {
    id: 'c2',
    peerId: 'p2',
    peerName: 'Jay',
    peerAvatarUri: NEARBY[1].avatarUri,
    peerDateOfBirth: NEARBY[1].dateOfBirth,
    lastMessage: 'trail at 7 still good?',
    updatedAt: '2026-12-04T09:22:00',
    unread: 0,
  },
];

export const THREADS: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: 'm1',
      kind: 'text',
      body: 'hey — saw you on the radar',
      fromMe: true,
      sentAt: '2026-12-05T17:55:00',
    },
    {
      id: 'm2',
      kind: 'text',
      body: 'same! your vibe tag is accurate',
      fromMe: false,
      sentAt: '2026-12-05T17:56:00',
    },
    {
      id: 'm3',
      kind: 'text',
      body: 'send me that mix when you land',
      fromMe: false,
      sentAt: '2026-12-05T18:10:00',
    },
  ],
  c2: [
    {
      id: 'm4',
      kind: 'text',
      body: 'trail at 7 still good?',
      fromMe: false,
      sentAt: '2026-12-04T09:22:00',
    },
  ],
};

export const CALL_LOG: CallLogItem[] = [
  {
    id: 'call1',
    peerId: 'p1',
    peerName: 'Mira',
    peerAvatarUri: NEARBY[0].avatarUri,
    peerDateOfBirth: NEARBY[0].dateOfBirth,
    kind: 'video',
    direction: 'outgoing',
    when: 'Yesterday · 22:14',
  },
  {
    id: 'call2',
    peerId: 'p3',
    peerName: 'Asha',
    peerAvatarUri: NEARBY[2].avatarUri,
    peerDateOfBirth: NEARBY[2].dateOfBirth,
    kind: 'voice',
    direction: 'missed',
    when: 'Dec 3 · 19:02',
  },
];