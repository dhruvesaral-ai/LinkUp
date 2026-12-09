import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';

export type ToastVariant =
  | 'profile_updated'
  | 'preferences_saved'
  | 'favourite_added'
  | 'favourite_removed'
  | 'coins_credited'
  | 'message_failed'
  | 'connection_lost'
  | 'connection_restored'
  | 'report_submitted'
  | 'creator_blocked'
  | 'save_failed';

export type ToastPayload = {
  variant: ToastVariant;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
};

export type ActiveToast = ToastPayload & {
  id: number;
};

export const TOAST_DEFAULTS: Record<
  ToastVariant,
  { message: string; icon: string; tone: 'dark' | 'light' | 'honey' | 'error' | 'secondary' | 'success'; defaultAction?: string }
> = {
  profile_updated: {
    message: 'Profile updated',
    icon: 'check-circle',
    tone: 'dark',
  },
  preferences_saved: {
    message: 'Preferences saved',
    icon: 'check-circle',
    tone: 'dark',
  },
  favourite_added: {
    message: 'Added to favourites',
    icon: 'favorite',
    tone: 'dark',
    defaultAction: 'View',
  },
  favourite_removed: {
    message: 'Removed from favourites',
    icon: 'heart-broken',
    tone: 'light',
    defaultAction: 'Undo',
  },
  coins_credited: {
    message: 'Coins credited to your wallet',
    icon: 'monetization-on',
    tone: 'honey',
  },
  message_failed: {
    message: 'Message failed to send',
    icon: 'error',
    tone: 'error',
    defaultAction: 'Retry',
  },
  connection_lost: {
    message: 'Connection lost. Reconnecting...',
    icon: 'wifi-off',
    tone: 'secondary',
  },
  connection_restored: {
    message: 'Connection restored',
    icon: 'wifi',
    tone: 'success',
  },
  report_submitted: {
    message: 'Report submitted. Thank you.',
    icon: 'shield',
    tone: 'dark',
  },
  creator_blocked: {
    message: 'Creator blocked',
    icon: 'block',
    tone: 'light',
    defaultAction: 'Undo',
  },
  save_failed: {
    message: 'Changes could not be saved',
    icon: 'warning',
    tone: 'error',
    defaultAction: 'Retry',
  },
};

type ToastContextValue = {
  activeToast: ActiveToast | null;
  showToast: (payload: ToastPayload) => void;
  dismissToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [activeToast, setActiveToast] = useState<ActiveToast | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setActiveToast(null);
  }, []);

  const showToast = useCallback(
    (payload: ToastPayload) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      const id = Date.now();
      setActiveToast({ ...payload, id });
      timerRef.current = setTimeout(() => {
        setActiveToast(current => (current?.id === id ? null : current));
      }, payload.durationMs ?? 3200);
    },
    [],
  );

  const value = useMemo(
    () => ({ activeToast, showToast, dismissToast }),
    [activeToast, showToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
