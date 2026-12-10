import React, { createContext, useContext } from 'react';

export type TransactionCategory =
  | 'purchases'
  | 'chats'
  | 'voice'
  | 'video'
  | 'photos'
  | 'refunds';

export type TransactionStatus = 'Completed' | 'Credited' | 'Pending' | 'Failed';

export type WalletTransaction = {
  id: string;
  category: TransactionCategory;
  title: string;
  dateGroup: 'Today' | 'Yesterday' | 'Earlier';
  timeLabel: string;
  subtitle: string;
  coinsDelta: number;
  status: TransactionStatus;
  creatorName?: string;
  creatorAvatarUri?: string;
  creatorVerified?: boolean;
  serviceLabel: string;
  durationLabel?: string;
  rateLabel?: string;
  paymentAmountInr?: number;
  paymentMethod?: string;
  refundReason?: string;
  originalTransactionId?: string;
};


export type SpendMeta = {
  category?: TransactionCategory;
  title?: string;
  creatorName?: string;
  creatorAvatarUri?: string;
  creatorVerified?: boolean;
  serviceLabel?: string;
  rateLabel?: string;
};

type WalletContextValue = {
  balance: number;
  transactions: WalletTransaction[];
  spendCoins: (amount: number, meta?: SpendMeta) => boolean;
  findTransaction: (id: string) => WalletTransaction | undefined;
};

const WalletContext = createContext<WalletContextValue | null>(null);

const emptyWallet: WalletContextValue = {
  balance: 0,
  transactions: [],
  spendCoins: amount => amount === 0,
  findTransaction: () => undefined,
};

export function WalletProvider({ children }: { children: React.ReactNode }) {
  return (
    <WalletContext.Provider value={emptyWallet}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet requires WalletProvider');
  }
  return ctx;
}
