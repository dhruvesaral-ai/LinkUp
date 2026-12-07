export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  ChatThread: {
    chatId: string;
    peerId: string;
    peerName: string;
    creatorId?: string;
    peerIsCreator?: boolean;
  };
  VoiceCall: { callId: string; peerName: string };
  VideoCall: { peerId: string; peerName: string };
  CreatorPayout: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  Chats: undefined;
  Calls: undefined;
  Profile: undefined;
};
