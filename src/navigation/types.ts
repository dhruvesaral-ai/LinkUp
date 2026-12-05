export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  ChatThread: { chatId: string; peerName: string };
  VoiceCall: { peerId: string; peerName: string };
  VideoCall: { peerId: string; peerName: string };
};

export type MainTabParamList = {
  Discover: undefined;
  Chats: undefined;
  Calls: undefined;
  Profile: undefined;
};