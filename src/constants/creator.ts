/** Creator monetization — swap before production payouts. */
export const CREATOR = {
  platformCommissionPercent: 20,
  creatorSharePercent: 80,
  /** Platform-set hourly chat price for creator threads (INR). */
  chatHourlyInr: 59,
  localCreatorId: 'creator-local',
} as const;

export function creatorShareFromGross(grossInr: number): number {
  return Math.round((grossInr * CREATOR.creatorSharePercent) / 100);
}