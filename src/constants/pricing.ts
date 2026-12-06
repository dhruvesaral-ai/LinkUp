/** Placeholder product pricing — swap for your live SKUs. */
export const PRICING = {
  freeChatThreadsWithReply: 2,
  chat: {
    label: 'Chat pass',
    unit: '1 hour',
    amountInr: 49,
    currencySymbol: '₹',
  },
  voice: {
    label: 'Voice call',
    unit: 'per minute',
    amountInr: 6,
    currencySymbol: '₹',
  },
  video: {
    label: 'Video call',
    unit: 'per minute',
    amountInr: 12,
    currencySymbol: '₹',
  },
  photoPlans: [
    { maxPhotos: 3 as const, amountInr: 29 },
    { maxPhotos: 6 as const, amountInr: 49 },
    { maxPhotos: 9 as const, amountInr: 69 },
  ],
} as const;

export type PhotoPlanMax = (typeof PRICING.photoPlans)[number]['maxPhotos'];

export function formatInr(amount: number): string {
  return `${PRICING.chat.currencySymbol}${amount}`;
}