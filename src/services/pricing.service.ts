import { apiMethods } from './api-method';

export type Price = {
  id: string;
  product: 'CHAT' | 'VOICE' | 'VIDEO' | 'PHOTO_PACK';
  quantity: number;
  amountPaise: number;
  currency: 'INR';
};

export class PricingService {
  getOffers(creatorId?: string) {
    const query = creatorId
      ? `?creatorId=${encodeURIComponent(creatorId)}`
      : '';
    return apiMethods.get<{ offers: Price[] }>(`/api/pricing${query}`);
  }
}

export const pricingService = new PricingService();
