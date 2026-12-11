import { authService } from './auth.service';

export type CoinPurchase = {
  id: string;
  bundleName: string;
  coinAmount: number;
  createdAt: string;
};

export type Wallet = {
  balance: number;
  checkoutEnabled: boolean;
  purchases: Array<CoinPurchase & { amountPaise: number; creditedAt: string }>;
  pending: CoinPurchase[];
  chatDebits?: { id: string; chargedCoins: number; createdAt: string; hasPhoto?: boolean }[];
  callDebits?: {
    id: string;
    media: 'VOICE' | 'VIDEO';
    createdAt: string;
    chargedMinutes: number;
    rateCoins: number;
    chargedCoins: number;
  }[];
};

type CheckoutOrder = {
  purchaseId: string;
  keyId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  coinAmount: number;
};

export type CheckoutResult = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

const path = '/api/wallet';

export const walletService = {
  getWallet: () => authService.http.get<Wallet>(path),
  createOrder: (subscriptionId: string) =>
    authService.http.post<CheckoutOrder>(path + '/orders', { subscriptionId }),
  verify: (purchaseId: string, result: CheckoutResult) =>
    authService.http.post<{ credited: boolean }>(`${path}/orders/${purchaseId}/verify`, {
      paymentId: result.razorpay_payment_id,
      orderId: result.razorpay_order_id,
      signature: result.razorpay_signature,
    }),
  reconcile: (purchaseId: string) =>
    authService.http.post<{ credited: boolean }>(`${path}/orders/${purchaseId}/reconcile`),
};
