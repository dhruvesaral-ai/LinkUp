export type UserProfile = {
  displayName: string;
  vibe: string;
  createdAt: string;
};

export type NearbyPerson = {
  id: string;
  name: string;
  vibe: string;
  distanceLabel: string;
  mutualInterest: string;
};

export type ChatPreview = {
  id: string;
  peerId: string;
  peerName: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
};

export type ChatMessage = {
  id: string;
  body: string;
  fromMe: boolean;
  sentAt: string;
};

export type CallLogItem = {
  id: string;
  peerId: string;
  peerName: string;
  kind: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  when: string;
};