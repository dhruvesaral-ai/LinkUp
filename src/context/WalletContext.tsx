import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { type CoinPackage, formatInrAmount } from '../data/coinPackages';
import { MOCK_CREATORS } from '../data/mockCreators';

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

const ananya = MOCK_CREATORS[0];
const meera = MOCK_CREATORS[2] ?? MOCK_CREATORS[0];
const riya = MOCK_CREATORS[4] ?? MOCK_CREATORS[1];

const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'VBL-PAY-88241',
    category: 'purchases',
    title: 'Coin purchase',
    dateGroup: 'Today',
    timeLabel: 'Today · 6:10 PM',
    subtitle: '6:10 PM · ₹399',
    coinsDelta: 600,
    status: 'Completed',
    serviceLabel: 'Wallet recharge',
    paymentAmountInr: 399,
    paymentMethod: 'UPI',
  },
  {
    id: 'VBL-TXN-90412',
    category: 'voice',
    title: 'Voice call with Ananya',
    dateGroup: 'Today',
    timeLabel: 'Today · 4:25 PM',
    subtitle: '4:25 PM · 3 mins',
    coinsDelta: -90,
    status: 'Completed',
    creatorName: ananya.fullName,
    creatorAvatarUri: ananya.photos[0],
    creatorVerified: ananya.isVerified,
    serviceLabel: 'Voice call',
    durationLabel: '3 mins 00 secs',
    rateLabel: '30 coins/minute',
  },
  {
    id: 'VBL-TXN-90399',
    category: 'video',
    title: 'Video call with Riya',
    dateGroup: 'Today',
    timeLabel: 'Today · 1:15 PM',
    subtitle: '1:15 PM · 3 mins',
    coinsDelta: -240,
    status: 'Completed',
    creatorName: riya.fullName,
    creatorAvatarUri: riya.photos[0],
    creatorVerified: riya.isVerified,
    serviceLabel: 'Video call',
    durationLabel: '3 mins 00 secs',
    rateLabel: '80 coins/minute',
  },
  {
    id: 'VBL-TXN-90392',
    category: 'chats',
    title: 'Message to Meera',
    dateGroup: 'Yesterday',
    timeLabel: 'Yesterday · 9:15 PM',
    subtitle: '9:15 PM · 1 message',
    coinsDelta: -5,
    status: 'Completed',
    creatorName: meera.fullName,
    creatorAvatarUri: meera.photos[0],
    creatorVerified: meera.isVerified,
    serviceLabel: 'Private message',
    rateLabel: '5 coins/message',
  },
  {
    id: 'VBL-TXN-90390',
    category: 'photos',
    title: 'Photo sharing',
    dateGroup: 'Yesterday',
    timeLabel: 'Yesterday · 7:40 PM',
    subtitle: '7:40 PM · To Ananya',
    coinsDelta: -20,
    status: 'Completed',
    creatorName: ananya.fullName,
    creatorAvatarUri: ananya.photos[0],
    creatorVerified: ananya.isVerified,
    serviceLabel: 'Photo sharing',
    rateLabel: '20 coins/photo',
  },
  {
    id: 'VBL-REF-90388',
    category: 'refunds',
    title: 'Refund',
    dateGroup: 'Yesterday',
    timeLabel: 'Yesterday · 3:05 PM',
    subtitle: '3:05 PM · Dropped call',
    coinsDelta: 30,
    status: 'Credited',
    serviceLabel: 'Wallet refund',
    refundReason:
      'Voice call disconnected early due to a network drop before the minute completed.',
    originalTransactionId: 'VBL-TXN-90388',
  },
];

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
  addCoins: (amount: number) => void;
  recordPurchase: (pkg: CoinPackage) => WalletTransaction;
  findTransaction: (id: string) => WalletTransaction | undefined;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState(420);
  const balanceRef = useRef(420);
  const [transactions, setTransactions] =
    useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);

  const spendCoins = useCallback((amount: number, meta?: SpendMeta) => {
    if (balanceRef.current < amount) return false;
    balanceRef.current -= amount;
    setBalance(current => Math.max(0, current - amount));
    if (meta?.title) {
      const nextTxn: WalletTransaction = {
        id: `VBL-TXN-${Date.now().toString().slice(-5)}`,
        category: meta.category ?? 'chats',
        title: meta.title,
        dateGroup: 'Today',
        timeLabel: 'Today · Just now',
        subtitle: `Just now · ${meta.serviceLabel ?? 'Vibelo'}`,
        coinsDelta: -amount,
        status: 'Completed',
        creatorName: meta.creatorName,
        creatorAvatarUri: meta.creatorAvatarUri,
        creatorVerified: meta.creatorVerified,
        serviceLabel: meta.serviceLabel ?? 'Conversation',
        rateLabel: meta.rateLabel,
      };
      setTransactions(prev => [nextTxn, ...prev]);
    }
    return true;
  }, []);

  const addCoins = useCallback((amount: number) => {
    balanceRef.current += amount;
    setBalance(current => current + amount);
  }, []);

  const recordPurchase = useCallback((pkg: CoinPackage): WalletTransaction => {
    balanceRef.current += pkg.coins;
    setBalance(current => current + pkg.coins);
    const txn: WalletTransaction = {
      id: `VBL-PAY-${Date.now().toString().slice(-5)}`,
      category: 'purchases',
      title: 'Coin purchase',
      dateGroup: 'Today',
      timeLabel: 'Today · Just now',
      subtitle: `Just now · ${formatInrAmount(pkg.priceInr)}`,
      coinsDelta: pkg.coins,
      status: 'Completed',
      serviceLabel: 'Wallet recharge',
      paymentAmountInr: pkg.priceInr,
      paymentMethod: 'App Store / Google Play',
    };
    setTransactions(prev => [txn, ...prev]);
    return txn;
  }, []);

  const findTransaction = useCallback(
    (id: string) => transactions.find(item => item.id === id),
    [transactions],
  );

  return (
    <WalletContext.Provider
      value={{
        balance,
        transactions,
        spendCoins,
        addCoins,
        recordPurchase,
        findTransaction,
      }}>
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
