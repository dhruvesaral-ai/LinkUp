import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { AudioRoute } from '../components/voice/AudioOutputSheet';
import type { DiscoverCreator } from '../data/mockCreators';
import { useWallet } from './WalletContext';

export type MinimizedVideoCallState = {
  callId: string;
  creator: DiscoverCreator;
  elapsedSeconds: number;
  coinsSpent: number;
  micMuted: boolean;
  cameraOff: boolean;
  creatorCameraOff: boolean;
  frontCamera: boolean;
  audioRoute: AudioRoute;
};

type MinimizedCallContextValue = {
  minimizedCall: MinimizedVideoCallState | null;
  exhaustedCall: MinimizedVideoCallState | null;
  minimizeCall: (state: MinimizedVideoCallState) => void;
  clearMinimizedCall: () => void;
  consumeExhaustedCall: () => void;
};

const MinimizedCallContext = createContext<MinimizedCallContextValue | null>(
  null,
);

/** Holds active in-app Picture-in-Picture video call state and keeps elapsed time & billing ticking. */
export function MinimizedCallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { spendCoins } = useWallet();
  const [minimizedCall, setMinimizedCall] =
    useState<MinimizedVideoCallState | null>(null);
  const [exhaustedCall, setExhaustedCall] =
    useState<MinimizedVideoCallState | null>(null);

  useEffect(() => {
    if (!minimizedCall) return;
    const rate = minimizedCall.creator.rates.videoCoinsPerMin;

    const timer = setInterval(() => {
      setMinimizedCall(current => {
        if (!current) return null;
        const nextSeconds = current.elapsedSeconds + 1;
        let nextCoins = current.coinsSpent;
        if (nextSeconds % 60 === 0) {
          const charged = spendCoins(rate);
          if (!charged) {
            setExhaustedCall({
              ...current,
              elapsedSeconds: nextSeconds,
            });
            return null;
          }
          nextCoins += rate;
        }
        return {
          ...current,
          elapsedSeconds: nextSeconds,
          coinsSpent: nextCoins,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [minimizedCall, spendCoins]);

  const minimizeCall = useCallback((state: MinimizedVideoCallState) => {
    setExhaustedCall(null);
    setMinimizedCall(state);
  }, []);

  const clearMinimizedCall = useCallback(() => {
    setMinimizedCall(null);
  }, []);

  const consumeExhaustedCall = useCallback(() => {
    setExhaustedCall(null);
  }, []);

  return (
    <MinimizedCallContext.Provider
      value={{
        minimizedCall,
        exhaustedCall,
        minimizeCall,
        clearMinimizedCall,
        consumeExhaustedCall,
      }}>
      {children}
    </MinimizedCallContext.Provider>
  );
}

export function useMinimizedCall() {
  const ctx = useContext(MinimizedCallContext);
  if (!ctx) {
    throw new Error('useMinimizedCall requires MinimizedCallProvider');
  }
  return ctx;
}
