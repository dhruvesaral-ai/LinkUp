export type CoinPackage = {
  id: string;
  coins: number;
  priceInr: number;
  badge?: 'Popular' | 'Best value';
  subtitle?: string;
};


export function formatInrAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
