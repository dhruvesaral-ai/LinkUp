export type CoinPackage = {
  id: string;
  coins: number;
  priceInr: number;
  badge?: 'Popular' | 'Best value';
  subtitle?: string;
};

export const COIN_PACKAGES: CoinPackage[] = [
  { id: 'pack-100', coins: 100, priceInr: 99 },
  { id: 'pack-250', coins: 250, priceInr: 199 },
  {
    id: 'pack-600',
    coins: 600,
    priceInr: 399,
    badge: 'Popular',
    subtitle: 'Popular digital coin pack',
  },
  { id: 'pack-1200', coins: 1200, priceInr: 699 },
  { id: 'pack-2500', coins: 2500, priceInr: 1299 },
  {
    id: 'pack-5000',
    coins: 5000,
    priceInr: 2499,
    badge: 'Best value',
    subtitle: 'Best value digital coin pack',
  },
];

export const QUICK_RECHARGE_PACKAGE_IDS = ['pack-250', 'pack-600', 'pack-1200'];

export function pickRecommendedPackage(shortfallCoins: number): CoinPackage {
  return (
    COIN_PACKAGES.find(pkg => pkg.coins >= Math.max(100, shortfallCoins * 3)) ??
    COIN_PACKAGES[0]
  );
}

export function formatInrAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
