import { apiMethods } from './api-method';

export type Subscription = {
  id: string;
  name: string;
  coinAmount: number;
  pricePaise: number;
};

export type Plan = {
  id: string;
  voiceCoinsPerMinute: number;
  videoCoinsPerMinute: number;
  chatCoinsPerMessage: number;
  photoCoinsPerPhoto: number;
};

export type Price = {
  id: string;
  product: 'CHAT' | 'VOICE' | 'VIDEO' | 'PHOTO_PACK';
  quantity: number;
  amountPaise: number;
  currency: 'INR';
};

export class PricingService {
  listSubscriptions() {
    return apiMethods.get<{ subscriptions: Subscription[] }>('/api/subscriptions');
  }

  getActivePlan() {
    return apiMethods.get<{ plan: Plan | null }>('/api/plans');
  }

  getOffers(creatorId?: string) {
    const query = creatorId
      ? `?creatorId=${encodeURIComponent(creatorId)}`
      : '';
    return apiMethods.get<{ offers: Price[] }>(`/api/pricing${query}`);
  }
}

export const pricingService = new PricingService();
