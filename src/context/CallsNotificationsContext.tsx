import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { authService } from '../services/auth.service';
import type { RootStackParamList } from '../navigation/types';
import type { DiscoverCreator } from '../data/mockCreators';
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
  | { route: 'ChatThread'; params: RootStackParamList['ChatThread'] }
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
  notificationsError: boolean;
  notificationsLoading: boolean;
  refreshNotifications: () => Promise<void>;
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
  const activeAccount = useRef(accountId);
  activeAccount.current = accountId;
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
  const [feed, setFeed] = useState<{
    owner: string;
    items: AppNotificationItem[];
  }>();
  const [feedError, setFeedError] = useState<string>();
  const feedRequest = useRef(0);
  const notifications = useMemo(
    () => (feed?.owner === accountId ? feed?.items ?? [] : []),
    [feed, accountId],
  );
  const refreshNotifications = useCallback(async () => {
    if (!accountId) return;
    const request = ++feedRequest.current;
    try {
      type Row = Omit<AppNotificationItem, 'dateGroup' | 'timestamp'> & {
        createdAt: string;
      };
      const { notifications: rows } = await authService.http.get<{
        notifications: Row[];
      }>('/api/me/notifications');
      if (request !== feedRequest.current) return;
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const items = rows.map((row): AppNotificationItem => {
        const date = new Date(row.createdAt);
        const dateGroup =
          date.toDateString() === today.toDateString()
            ? 'Today'
            : date.toDateString() === yesterday.toDateString()
            ? 'Yesterday'
            : 'Earlier';
        return {
          ...row,
          dateGroup,
          timestamp:
            dateGroup === 'Earlier'
              ? date.toLocaleString()
              : date.toLocaleTimeString(undefined, {
                  hour: 'numeric',
                  minute: '2-digit',
                }),
        };
      });
      setFeed({ owner: accountId, items });
      setFeedError(undefined);
    } catch {
      if (request === feedRequest.current) setFeedError(accountId);
    }
  }, [accountId]);

  useEffect(() => {
    void refreshNotifications();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') void refreshNotifications();
    });
    return () => {
      feedRequest.current++;
      subscription.remove();
    };
  }, [refreshNotifications]);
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

  const markRead = useCallback(
    async (ids: string[]) => {
      if (!ids.length || !accountId) return;
      try {
        await authService.http.post('/api/me/notifications/read', { ids });
        if (activeAccount.current !== accountId) return;
        setFeed(prev =>
          prev?.owner === accountId
            ? {
                ...prev,
                items: prev.items.map(item =>
                  ids.includes(item.id) ? { ...item, unread: false } : item,
                ),
              }
            : prev,
        );
        void refreshNotifications();
      } catch {
        if (activeAccount.current === accountId) setFeedError(accountId);
      }
    },
    [accountId, refreshNotifications],
  );
  const markNotificationRead = (id: string) => {
    void markRead([id]);
  };
  const markAllNotificationsRead = () => {
    void markRead(
      notifications.filter(item => item.unread).map(item => item.id),
    );
  };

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
        notificationsLoading: Boolean(
          accountId && feed?.owner !== accountId && feedError !== accountId,
        ),
        notificationsError: Boolean(accountId && accountId === feedError),
        refreshNotifications,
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
