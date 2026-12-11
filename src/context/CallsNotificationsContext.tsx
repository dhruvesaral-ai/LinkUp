import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { MOCK_CREATORS, type DiscoverCreator } from '../data/mockCreators';
import { pricingService, type Plan } from '../services/pricing.service';
import {
  voiceCallService,
  type CallHistoryRecord,
} from '../services/voice-call.service';
import { useProfileContext } from './ProfileContext';

export type CallMediaKind = 'voice' | 'video';
export type CallDirection = 'incoming' | 'outgoing';
export type CallEntryStatus = CallHistoryRecord['status'];
export type DateBucket = 'Today' | 'Yesterday' | 'Earlier';

export type CallHistoryItem = {
  id: string;
  creator: DiscoverCreator;
  peerIsCreator: boolean;
  media: CallMediaKind;
  direction: CallDirection;
  status: CallEntryStatus;
  dateGroup: DateBucket;
  dateLabel: string;
  timeLabel: string;
  durationShort: string | null;
  durationFull: string;
  coinsSpent?: number;
};

function toHistoryItem(
  call: CallHistoryRecord,
  plan: Plan | null,
  now: Date,
): CallHistoryItem {
  const { peer } = call;
  const date = new Date(call.createdAt);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const dateGroup =
    date.toDateString() === now.toDateString()
      ? 'Today'
      : date.toDateString() === yesterday.toDateString()
      ? 'Yesterday'
      : 'Earlier';
  const dateLabel =
    dateGroup === 'Earlier'
      ? date.toLocaleDateString(undefined, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : dateGroup;
  const time = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  const seconds = call.durationSeconds;
  const minutes = seconds === null ? null : Math.floor(seconds / 60);
  const remaining =
    seconds === null ? null : String(seconds % 60).padStart(2, '0');
  const durationShort = seconds === null ? null : `${minutes}m ${remaining}s`;
  const fullName = peer.displayName?.trim() || 'Vibelo user';
  const media = call.media === 'VIDEO' ? 'video' : 'voice';
  return {
    id: call.id,
    peerIsCreator: peer.isCreator,
    creator: {
      id: peer.id,
      firstName: fullName.split(/\s+/)[0],
      fullName,
      age: 0,
      status: peer.isOnline ? 'online' : 'offline',
      isVerified: peer.isVerified,
      photos: peer.avatarUrl ? [peer.avatarUrl] : [],
      languages: [],
      interests: [],
      bio: '',
      voiceIntroDuration: '',
      quickAction: 'chat',
      section: peer.isOnline ? 'available' : 'recommended',
      rates: {
        chatCoins: plan?.chatCoinsPerMessage ?? 0,
        voiceCoinsPerMin: plan?.voiceCoinsPerMinute ?? 0,
        videoCoinsPerMin: plan?.videoCoinsPerMinute ?? 0,
        photoCoins: plan?.photoCoinsPerPhoto ?? 0,
      },
    },
    media,
    direction: call.direction,
    status: call.status,
    dateGroup,
    dateLabel: `${dateLabel} · ${time}`,
    timeLabel: `${time} · ${
      call.status === 'Completed' && seconds !== null
        ? durationShort
        : call.status
    }`,
    durationShort,
    durationFull:
      seconds === null ? 'Unavailable' : `${minutes} min ${remaining} sec`,
    coinsSpent: call.coinsSpent ?? undefined,
  };
}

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
const meera = MOCK_CREATORS[2];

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
  callHistoryLoading: boolean;
  callHistoryError: boolean;
  callRatesAvailable: boolean;
  refreshCallHistory: () => Promise<void>;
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
  const accountId = useProfileContext().account?.id;
  const requestId = useRef(0);
  const [history, setHistory] = useState<{
    accountId: string;
    calls: CallHistoryItem[];
    hasRates: boolean;
    loading: boolean;
    error: boolean;
  }>();
  const [hiddenCallIds, setHiddenCallIds] = useState<string[]>([]);
  const [searches, setSearches] = useState<{
    accountId: string;
    terms: string[];
  }>();
  const accountHistory = history?.accountId === accountId ? history : undefined;
  const callHistory = useMemo(
    () =>
      accountHistory?.calls.filter(call => !hiddenCallIds.includes(call.id)) ??
      [],
    [accountHistory, hiddenCallIds],
  );
  const recentCallSearches =
    searches?.accountId === accountId ? searches?.terms ?? [] : [];
  const refreshCallHistory = useCallback(async () => {
    if (!accountId) return;
    const id = ++requestId.current;
    setHistory(prev => ({
      accountId,
      calls: prev?.accountId === accountId ? prev.calls : [],
      hasRates: prev?.accountId === accountId && prev.hasRates,
      loading: true,
      error: false,
    }));
    const loadPlan = pricingService
      .getActivePlan()
      .then(result => result.plan)
      .catch(() => null);
    try {
      const records: CallHistoryRecord[] = [];
      let cursor: string | null = null;
      do {
        const page = await voiceCallService.listHistory(cursor ?? undefined);
        if (id !== requestId.current) return;
        records.push(...page.calls);
        cursor = page.nextCursor;
      } while (cursor);
      const plan = await loadPlan;
      if (id !== requestId.current) return;
      const now = new Date();
      setHistory({
        accountId,
        calls: records.map(record => toHistoryItem(record, plan, now)),
        hasRates: Boolean(plan),
        loading: false,
        error: false,
      });
    } catch {
      if (id === requestId.current) {
        setHistory(prev =>
          prev?.accountId === accountId
            ? { ...prev, loading: false, error: true }
            : prev,
        );
      }
    }
  }, [accountId]);
  const [notifications, setNotifications] = useState<AppNotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [preferences, setPreferences] =
    useState<NotificationPreferencesState>(INITIAL_PREFERENCES);
  const [reminderCreatorIds, setReminderCreatorIds] = useState<string[]>([]);

  const unreadCount = useMemo(
    () => notifications.filter(item => item.unread).length,
    [notifications],
  );

  const removeCallFromHistory = useCallback((callId: string) => {
    setHiddenCallIds(prev => [...prev, callId]);
  }, []);

  const findCallById = useCallback(
    (callId: string) => callHistory.find(item => item.id === callId),
    [callHistory],
  );

  const addCallSearchTerm = useCallback(
    (term: string) => {
      const clean = term.trim();
      if (!clean || !accountId) return;
      setSearches(prev => ({
        accountId,
        terms: [
          clean,
          ...(prev?.accountId === accountId ? prev.terms : []).filter(
            item => item.toLowerCase() !== clean.toLowerCase(),
          ),
        ].slice(0, 6),
      }));
    },
    [accountId],
  );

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
        callHistoryLoading: accountHistory?.loading ?? Boolean(accountId),
        callHistoryError: accountHistory?.error ?? false,
        callRatesAvailable: accountHistory?.hasRates ?? false,
        refreshCallHistory,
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
      }}
    >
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
