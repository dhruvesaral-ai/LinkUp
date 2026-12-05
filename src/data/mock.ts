import { CallLogItem, ChatMessage, ChatPreview, NearbyPerson } from '../types';

export const NEARBY: NearbyPerson[] = [
  {
    id: 'p1',
    name: 'Mira',
    vibe: 'late-night voice notes',
    distanceLabel: 'same building',
    mutualInterest: 'indie playlists',
  },
  {
    id: 'p2',
    name: 'Jay',
    vibe: 'weekend hikes',
    distanceLabel: 'three blocks',
    mutualInterest: 'film cameras',
  },
  {
    id: 'p3',
    name: 'Asha',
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
    lastMessage: 'send me that mix when you land',
    updatedAt: '2026-12-05T18:10:00',
    unread: 2,
  },
  {
    id: 'c2',
    peerId: 'p2',
    peerName: 'Jay',
    lastMessage: 'trail at 7 still good?',
    updatedAt: '2026-12-04T09:22:00',
    unread: 0,
  },
];

export const THREADS: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: 'm1',
      body: 'hey — saw you on the radar',
      fromMe: true,
      sentAt: '2026-12-05T17:55:00',
    },
    {
      id: 'm2',
      body: 'same! your vibe tag is accurate',
      fromMe: false,
      sentAt: '2026-12-05T17:56:00',
    },
    {
      id: 'm3',
      body: 'send me that mix when you land',
      fromMe: false,
      sentAt: '2026-12-05T18:10:00',
    },
  ],
  c2: [
    {
      id: 'm4',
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
    kind: 'video',
    direction: 'outgoing',
    when: 'Yesterday · 22:14',
  },
  {
    id: 'call2',
    peerId: 'p3',
    peerName: 'Asha',
    kind: 'voice',
    direction: 'missed',
    when: 'Dec 3 · 19:02',
  },
];