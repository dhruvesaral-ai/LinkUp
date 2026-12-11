import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { formatInrAmount } from '../data/coinPackages';
import { walletService, type Wallet } from '../services/wallet.service';
import { useProfileContext } from './ProfileContext';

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
  wallet?: Wallet;
  refresh: () => Promise<void>;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { account } = useProfileContext();
  const userId = account?.id;
  const [loaded, setLoaded] = useState<{
    userId: string;
    wallet: Wallet;
  }>();
  const wallet = loaded?.userId === userId ? loaded?.wallet : undefined;
  const refresh = useCallback(async () => {
    if (!userId) return;
    const wallet = await walletService.getWallet();
    setLoaded({ userId, wallet });
  }, [userId]);

  useEffect(() => {
    void refresh().catch(() => {});
  }, [refresh]);

  const transactions = (wallet?.purchases ?? []).map(
    (purchase): WalletTransaction => {
      const date = new Date(purchase.creditedAt);
      return {
        id: purchase.id,
        category: 'purchases',
        title: 'Coin purchase',
        dateGroup:
          date.toDateString() === new Date().toDateString()
            ? 'Today'
            : 'Earlier',
        timeLabel: date.toLocaleString(),
        subtitle: `${purchase.bundleName} · ${formatInrAmount(
          purchase.amountPaise / 100,
        )}`,
        coinsDelta: purchase.coinAmount,
        status: 'Credited',
        serviceLabel: 'Coin top-up',
        paymentAmountInr: purchase.amountPaise / 100,
        paymentMethod: 'Razorpay',
      };
    },
  );
  for (const debit of wallet?.chatDebits ?? []) {
    const date = new Date(debit.createdAt);
    transactions.push({
      id: debit.id,
      category: debit.hasPhoto ? 'photos' : 'chats',
      title: debit.hasPhoto ? 'Chat photo' : 'Chat message',
      dateGroup:
        date.toDateString() === new Date().toDateString() ? 'Today' : 'Earlier',
      timeLabel: date.toLocaleString(),
      subtitle: debit.hasPhoto ? 'Photo sent' : 'Message sent',
      coinsDelta: -debit.chargedCoins,
      status: 'Completed',
      serviceLabel: debit.hasPhoto ? 'Photo sharing' : 'Chat',
    });
  }
  for (const debit of wallet?.callDebits ?? []) {
    const date = new Date(debit.createdAt);
    const category = debit.media === 'VIDEO' ? 'video' : 'voice';
    const title = category === 'video' ? 'Video call' : 'Voice call';
    transactions.push({
      id: debit.id,
      category,
      title,
      dateGroup:
        date.toDateString() === new Date().toDateString() ? 'Today' : 'Earlier',
      timeLabel: date.toLocaleString(),
      subtitle: `${debit.chargedMinutes} billed ${
        debit.chargedMinutes === 1 ? 'minute' : 'minutes'
      }`,
      coinsDelta: -debit.chargedCoins,
      status: 'Completed',
      serviceLabel: title,
      rateLabel: `${debit.rateCoins} coins/minute`,
    });
  }
  const transactionTimes = new Map([
    ...(wallet?.purchases ?? []).map(
      item => [item.id, Date.parse(item.creditedAt)] as const,
    ),
    ...(wallet?.chatDebits ?? []).map(
      item => [item.id, Date.parse(item.createdAt)] as const,
    ),
    ...(wallet?.callDebits ?? []).map(
      item => [item.id, Date.parse(item.createdAt)] as const,
    ),
  ]);
  transactions.sort(
    (left, right) =>
      (transactionTimes.get(right.id) ?? 0) -
      (transactionTimes.get(left.id) ?? 0),
  );

  return (
    <WalletContext.Provider
      value={{
        balance: wallet?.balance ?? 0,
        wallet,
        transactions,
        refresh,
        spendCoins: amount => amount === 0,
        findTransaction: id =>
          transactions.find(transaction => transaction.id === id),
      }}
    >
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
