import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { MOCK_CREATORS, type DiscoverCreator } from '../data/mockCreators';

export type CallMediaKind = 'voice' | 'video';
export type CallDirection = 'incoming' | 'outgoing';
export type CallEntryStatus = 'Completed' | 'Missed';
export type DateBucket = 'Today' | 'Yesterday' | 'Earlier';

export type CallHistoryItem = {
  id: string;
  creatorId: string;
  creator: DiscoverCreator;
  media: CallMediaKind;
  direction: CallDirection;
  status: CallEntryStatus;
  dateGroup: DateBucket;
  dateLabel: string;
  timeLabel: string;
  durationShort: string;
  durationFull: string;
  ratePerMin: number;
  coinsSpent: number;
  transactionId?: string;
};

export type AppNotificationKind =
  | 'new_message'
  | 'missed_voice'
  | 'missed_video'
  | 'creator_online'
  | 'coin_purchase'
  | 'coin_refund'
  | 'payment_status'
  | 'support_reply'
  | 'platform_announcement';

export type AppNotificationTarget =
  | { route: 'ChatThread'; creator: DiscoverCreator }
  | { route: 'CallDetails'; callId: string }
  | { route: 'CreatorProfile'; creator: DiscoverCreator }
  | { route: 'TransactionDetails'; transactionId: string }
  | { route: 'RefundDetails'; transactionId: string }
  | { route: 'PaymentSupport'; transactionId?: string }
  | { route: 'HowCoinsWork' };

export type AppNotificationItem = {
  id: string;
  kind: AppNotificationKind;
  title: string;
  description: string;
  timestamp: string;
  dateGroup: DateBucket;
  unread: boolean;
  avatarUri?: string;
  isOnline?: boolean;
  iconName?: string;
  target: AppNotificationTarget;
};

export type NotificationPreferencesState = {
  newMessages: boolean;
  incomingVoiceCalls: boolean;
  incomingVideoCalls: boolean;
  missedCalls: boolean;
  favouriteCreatorsOnline: boolean;
  creatorAvailabilityReminders: boolean;
  coinPurchaseConfirmations: boolean;
  refundUpdates: boolean;
  lowBalanceReminders: boolean;
  platformAnnouncements: boolean;
  offersAndPromotions: boolean;
};

const ananya = MOCK_CREATORS[0];
const aarav = MOCK_CREATORS[1];
const meera = MOCK_CREATORS[2];
const kabir = MOCK_CREATORS[3];

const INITIAL_CALL_HISTORY: CallHistoryItem[] = [
  {
    id: 'call-hist-1',
    creatorId: ananya.id,
    creator: ananya,
    media: 'voice',
    direction: 'outgoing',
    status: 'Completed',
    dateGroup: 'Today',
    dateLabel: 'Today · 4:25 PM',
    timeLabel: '4:25 PM · 3m 00s',
    durationShort: '3m 00s',
    durationFull: '3 mins 00 secs',
    ratePerMin: ananya.rates.voiceCoinsPerMin,
    coinsSpent: 90,
    transactionId: 'VBL-TXN-90412',
  },
  {
    id: 'call-hist-2',
    creatorId: aarav.id,
    creator: aarav,
    media: 'voice',
    direction: 'incoming',
    status: 'Missed',
    dateGroup: 'Today',
    dateLabel: 'Today · 1:10 PM',
    timeLabel: '1:10 PM · Voice',
    durationShort: '0m 00s',
    durationFull: '0 mins 00 secs',
    ratePerMin: aarav.rates.voiceCoinsPerMin,
    coinsSpent: 0,
  },
  {
    id: 'call-hist-3',
    creatorId: meera.id,
    creator: meera,
    media: 'video',
    direction: 'incoming',
    status: 'Completed',
    dateGroup: 'Yesterday',
    dateLabel: 'Yesterday · 8:40 PM',
    timeLabel: '8:40 PM · 5m 12s',
    durationShort: '5m 12s',
    durationFull: '5 mins 12 secs',
    ratePerMin: meera.rates.videoCoinsPerMin,
    coinsSpent: 400,
    transactionId: 'VBL-TXN-90399',
  },
  {
    id: 'call-hist-4',
    creatorId: kabir.id,
    creator: kabir,
    media: 'video',
    direction: 'incoming',
    status: 'Missed',
    dateGroup: 'Earlier',
    dateLabel: 'Tue · 7:15 PM',
    timeLabel: 'Tue · Video',
    durationShort: '0m 00s',
    durationFull: '0 mins 00 secs',
    ratePerMin: kabir.rates.videoCoinsPerMin,
    coinsSpent: 0,
  },
];

const INITIAL_NOTIFICATIONS: AppNotificationItem[] = [
  {
    id: 'notif-1',
    kind: 'new_message',
    title: 'New message from Ananya',
    description: '“Hey! Free for a quick voice catch-up?”',
    timestamp: '10m ago',
    dateGroup: 'Today',
    unread: true,
    avatarUri: ananya.photos[0],
    target: { route: 'ChatThread', creator: ananya },
  },
  {
    id: 'notif-2',
    kind: 'missed_voice',
    title: 'Missed voice call',
    description: 'Aarav Mehta tried calling you on voice.',
    timestamp: '1h ago',
    dateGroup: 'Today',
    unread: true,
    avatarUri: aarav.photos[0],
    target: { route: 'CallDetails', callId: 'call-hist-2' },
  },
  {
    id: 'notif-3',
    kind: 'creator_online',
    title: 'Meera Nair is now online',
    description: 'Available now for chat and video calls.',
    timestamp: '2h ago',
    dateGroup: 'Today',
    unread: true,
    avatarUri: meera.photos[0],
    isOnline: true,
    target: { route: 'CreatorProfile', creator: meera },
  },
  {
    id: 'notif-4',
    kind: 'coin_purchase',
    title: 'Coins added to wallet',
    description: '+600 coins from your ₹399 recharge.',
    timestamp: '4h ago',
    dateGroup: 'Today',
    unread: false,
    iconName: 'monetization-on',
    target: { route: 'TransactionDetails', transactionId: 'VBL-PAY-88241' },
  },
  {
    id: 'notif-5',
    kind: 'missed_video',
    title: 'Missed video call',
    description: 'Kabir Verma sent a video call request.',
    timestamp: 'Yesterday · 7:15 PM',
    dateGroup: 'Yesterday',
    unread: false,
    avatarUri: kabir.photos[0],
    target: { route: 'CallDetails', callId: 'call-hist-4' },
  },
  {
    id: 'notif-6',
    kind: 'coin_refund',
    title: 'Coin refund credited',
    description: '+30 coins refunded for a dropped voice call.',
    timestamp: 'Yesterday · 3:05 PM',
    dateGroup: 'Yesterday',
    unread: false,
    iconName: 'replay',
    target: { route: 'RefundDetails', transactionId: 'VBL-REF-90388' },
  },
  {
    id: 'notif-7',
    kind: 'payment_status',
    title: 'Payment status update',
    description: 'Your UPI payment VBL-PAY-88241 is settled.',
    timestamp: 'Yesterday · 11:20 AM',
    dateGroup: 'Yesterday',
    unread: false,
    iconName: 'receipt-long',
    target: { route: 'TransactionDetails', transactionId: 'VBL-PAY-88241' },
  },
  {
    id: 'notif-8',
    kind: 'support_reply',
    title: 'Support ticket response',
    description: 'Our team replied to your payment enquiry.',
    timestamp: 'Tue · 5:00 PM',
    dateGroup: 'Earlier',
    unread: false,
    iconName: 'support-agent',
    target: { route: 'PaymentSupport', transactionId: 'VBL-PAY-88241' },
  },
  {
    id: 'notif-9',
    kind: 'platform_announcement',
    title: 'Vibelo safety & coin guide',
    description: 'Learn how per-minute call protection works.',
    timestamp: 'Mon · 9:30 AM',
    dateGroup: 'Earlier',
    unread: false,
    iconName: 'campaign',
    target: { route: 'HowCoinsWork' },
  },
];

const INITIAL_PREFERENCES: NotificationPreferencesState = {
  newMessages: true,
  incomingVoiceCalls: true,
  incomingVideoCalls: true,
  missedCalls: true,
  favouriteCreatorsOnline: true,
  creatorAvailabilityReminders: true,
  coinPurchaseConfirmations: true,
  refundUpdates: true,
  lowBalanceReminders: true,
  platformAnnouncements: true,
  offersAndPromotions: false,
};

type CallsNotificationsContextValue = {
  callHistory: CallHistoryItem[];
  recentCallSearches: string[];
  notifications: AppNotificationItem[];
  unreadCount: number;
  preferences: NotificationPreferencesState;
  reminderCreatorIds: string[];
  removeCallFromHistory: (callId: string) => void;
  findCallById: (callId: string) => CallHistoryItem | undefined;
  addCallSearchTerm: (term: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  togglePreference: (key: keyof NotificationPreferencesState) => void;
  isReminderEnabled: (creatorId: string) => boolean;
  setCreatorReminder: (creatorId: string, enabled: boolean) => void;
};

const CallsNotificationsContext =
  createContext<CallsNotificationsContextValue | null>(null);

/** Holds call history, search chips, notification feed, preferences, and creator online reminders. */
export function CallsNotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [callHistory, setCallHistory] =
    useState<CallHistoryItem[]>(INITIAL_CALL_HISTORY);
  const [recentCallSearches, setRecentCallSearches] = useState<string[]>([
    'Ananya',
    'Meera',
    'Video',
  ]);
  const [notifications, setNotifications] =
    useState<AppNotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [preferences, setPreferences] =
    useState<NotificationPreferencesState>(INITIAL_PREFERENCES);
  const [reminderCreatorIds, setReminderCreatorIds] = useState<string[]>([]);

  const unreadCount = useMemo(
    () => notifications.filter(item => item.unread).length,
    [notifications],
  );

  const removeCallFromHistory = useCallback((callId: string) => {
    setCallHistory(prev => prev.filter(item => item.id !== callId));
  }, []);

  const findCallById = useCallback(
    (callId: string) => callHistory.find(item => item.id === callId),
    [callHistory],
  );

  const addCallSearchTerm = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentCallSearches(prev => [
      clean,
      ...prev.filter(item => item.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 6));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(item => (item.id === id ? { ...item, unread: false } : item)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(item => ({ ...item, unread: false })));
  }, []);

  const togglePreference = useCallback(
    (key: keyof NotificationPreferencesState) => {
      setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    },
    [],
  );

  const isReminderEnabled = useCallback(
    (creatorId: string) => reminderCreatorIds.includes(creatorId),
    [reminderCreatorIds],
  );

  const setCreatorReminder = useCallback(
    (creatorId: string, enabled: boolean) => {
      setReminderCreatorIds(prev =>
        enabled
          ? Array.from(new Set([...prev, creatorId]))
          : prev.filter(id => id !== creatorId),
      );
    },
    [],
  );

  return (
    <CallsNotificationsContext.Provider
      value={{
        callHistory,
        recentCallSearches,
        notifications,
        unreadCount,
        preferences,
        reminderCreatorIds,
        removeCallFromHistory,
        findCallById,
        addCallSearchTerm,
        markNotificationRead,
        markAllNotificationsRead,
        togglePreference,
        isReminderEnabled,
        setCreatorReminder,
      }}>
      {children}
    </CallsNotificationsContext.Provider>
  );
}

export function useCallsNotifications() {
  const ctx = useContext(CallsNotificationsContext);
  if (!ctx) {
    throw new Error(
      'useCallsNotifications requires CallsNotificationsProvider',
    );
  }
  return ctx;
}
