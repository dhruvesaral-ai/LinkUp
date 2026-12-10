import type { AudioRoute } from '../components/voice/AudioOutputSheet';
import type { SystemStateKind } from '../components/system/SystemStateView';
import type { CoinPackage } from '../data/coinPackages';
import type { CreatorStatus, DiscoverCreator } from '../data/mockCreators';
import type { DiscoveryCreator } from '../services/account.service';

export type CallOutcomeKind =
  | 'busy'
  | 'unanswered'
  | 'insufficient_balance'
  | 'summary';

export type CallMediaMode = 'voice' | 'video';

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  CreatorMedia: undefined;
  CreatorChat: { creatorId: string; displayName: string };
  CreatorProfile: {
    creatorId: string;
    creator?: DiscoverCreator;
    discoveryCreator?: DiscoveryCreator;
  };
  ChatSearch: undefined;
  ChatThread: {
    chatId: string;
    peerId: string;
    peerName: string;
    peerAvatarUri?: string;
    peerVerified?: boolean;
    peerStatus?: CreatorStatus;
    creatorId?: string;
    peerIsCreator?: boolean;
  };
  SendPhotoPreview: {
    chatId: string;
    peerId: string;
    peerName: string;
    photoUri: string;
    photoCoins: number;
  };
  ReceivedPhotoViewer: {
    senderName: string;
    senderAvatarUri: string;
    senderVerified?: boolean;
    photoUri: string;
    timestamp: string;
    caption?: string;
  };
  MicrophonePermission: {
    creatorId: string;
    peerName: string;
    creator?: DiscoverCreator;
  };
  IncomingVoiceCall: {
    creatorId: string;
    peerName: string;
    creator?: DiscoverCreator;
  };
  VoiceCall: {
    callId: string;
    peerName: string;
    creatorId?: string;
    creator?: DiscoverCreator;
    initialPhase?: 'outgoing' | 'active';
  };
  CallOutcome: {
    mode?: CallMediaMode;
    outcome: CallOutcomeKind;
    creatorId: string;
    peerName: string;
    creator?: DiscoverCreator;
    durationLabel?: string;
    coinsSpent?: number;
  };
  CameraMicPermission: {
    creatorId: string;
    peerName: string;
    creator?: DiscoverCreator;
  };
  PreCallCameraPreview: {
    creatorId: string;
    peerName: string;
    creator?: DiscoverCreator;
  };
  IncomingVideoCall: {
    creatorId: string;
    peerName: string;
    creator?: DiscoverCreator;
  };
  VideoCall: {
    peerId: string;
    peerName: string;
    creatorId?: string;
    creator?: DiscoverCreator;
    initialPhase?: 'outgoing' | 'active';
    initialElapsedSeconds?: number;
    initialCoinsSpent?: number;
    initialMicMuted?: boolean;
    initialCameraOff?: boolean;
    initialCreatorCameraOff?: boolean;
    initialFrontCamera?: boolean;
    initialAudioRoute?: AudioRoute;
  };
  MyWallet: undefined;
  BuyCoins: {
    returnOrigin?: 'wallet' | 'chat' | 'call';
  } | undefined;
  PaymentProcessing: {
    selectedPackage: CoinPackage;
  };
  PaymentSuccessful: {
    coinsPurchased: number;
    transactionId: string;
  };
  PaymentFailed: {
    selectedPackage?: CoinPackage;
  };
  PaymentPending: {
    selectedPackage: CoinPackage;
    referenceId: string;
  };
  TransactionHistory: {
    initialEmpty?: boolean;
  } | undefined;
  TransactionDetails: {
    transactionId: string;
  };
  RefundDetails: {
    transactionId: string;
  };
  HowCoinsWork: undefined;
  PaymentSupport: {
    selectedTransactionId?: string;
  } | undefined;
  CallDetails: {
    callId: string;
  };
  SearchCallHistory: undefined;
  NotificationCentre: undefined;
  NotificationPermission: undefined;
  NotificationPreferences: undefined;
  EditProfile: undefined;
  PhotoCropPreview: {
    photoUri: string;
  };
  FavouriteCreators: undefined;
  LanguagePreferencesProfile: undefined;
  LocationPreferences: undefined;
  PrivacySafety: undefined;
  BlockedAccounts: undefined;
  AccountSettings: undefined;
  DeleteAccount: undefined;
  AccountDeletionSubmitted: undefined;
  AboutVibelo: undefined;
  HelpSupportCentre: undefined;
  Faq: { initialCategory?: string; initialQuery?: string } | undefined;
  HelpArticle: { articleId?: string } | undefined;
  ContactSupport:
    | { initialCategory?: string; relatedRef?: string; initialSubject?: string }
    | undefined;
  SupportRequestSubmitted: { ticketId: string; reference: string };
  MySupportTickets: undefined;
  SupportTicketDetails: { ticketId: string };
  ReportDetails: {
    creatorId?: string;
    creatorName: string;
    creatorAvatarUri?: string;
    category: string;
    relatedSession?: string;
  };
  ReportSubmitted: {
    reference: string;
    creatorId?: string;
    creatorName?: string;
    creatorAvatarUri?: string;
    alreadyBlocked?: boolean;
  };
  SafetyCentre: undefined;
  CommunityGuidelines: undefined;
  AccountRestricted: undefined;
  RequestAccountReview: undefined;
  AppFeedback: undefined;
  SystemState: {
    kind: SystemStateKind;
    estimatedBackText?: string;
  };
  DesignSystem: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  Chats: undefined;
  Calls: undefined;
  Profile: undefined;
};
