import AsyncStorage from '@react-native-async-storage/async-storage';
import { PRICING, type PhotoPlanMax } from '../constants/pricing';
import { STORAGE_KEYS } from './keys';

export type PricingEntitlements = {
  /** Chat thread ids that used a free slot (user message + peer reply). */
  qualifiedFreeChatIds: string[];
  /** ISO timestamp when hourly chat pass ends. */
  chatPassExpiresAt: string | null;
  /** Active photo plan cap (0 = none). */
  photoPlanMax: PhotoPlanMax | 0;
  /** Photos sent or received while on the current plan. */
  photosUsed: number;
};

const empty: PricingEntitlements = {
  qualifiedFreeChatIds: [],
  chatPassExpiresAt: null,
  photoPlanMax: 0,
  photosUsed: 0,
};

async function read(): Promise<PricingEntitlements> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.pricing);
  if (!raw) {
    return { ...empty };
  }
  const parsed = JSON.parse(raw) as Partial<PricingEntitlements>;
  return {
    qualifiedFreeChatIds: parsed.qualifiedFreeChatIds ?? [],
    chatPassExpiresAt: parsed.chatPassExpiresAt ?? null,
    photoPlanMax: parsed.photoPlanMax ?? 0,
    photosUsed: parsed.photosUsed ?? 0,
  };
}

async function write(next: PricingEntitlements): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.pricing, JSON.stringify(next));
}

export function hasActiveChatPass(entitlements: PricingEntitlements, now = Date.now()): boolean {
  if (!entitlements.chatPassExpiresAt) {
    return false;
  }
  return new Date(entitlements.chatPassExpiresAt).getTime() > now;
}

export function hasQualifyingExchange(
  messages: { fromMe: boolean; id?: string; kind?: string }[],
): boolean {
  const hasMine = messages.some(
    m =>
      m.fromMe &&
      (m.id?.startsWith('local-') ?? false) &&
      (m.kind === undefined || m.kind === 'text'),
  );
  const hasTheirs = messages.some(
    m => !m.fromMe && (m.kind === undefined || m.kind === 'text'),
  );
  return hasMine && hasTheirs;
}

export async function loadPricingEntitlements(): Promise<PricingEntitlements> {
  return read();
}

/** Count a free slot only after the user sent at least one message in this thread. */
export async function registerFreeChatIfQualified(
  chatId: string,
  messages: { fromMe: boolean; id?: string }[],
): Promise<PricingEntitlements> {
  const current = await read();
  if (!hasQualifyingExchange(messages)) {
    return current;
  }
  if (current.qualifiedFreeChatIds.includes(chatId)) {
    return current;
  }
  if (current.qualifiedFreeChatIds.length >= PRICING.freeChatThreadsWithReply) {
    return current;
  }
  const next = {
    ...current,
    qualifiedFreeChatIds: [...current.qualifiedFreeChatIds, chatId],
  };
  await write(next);
  return next;
}

export async function canSendChatMessage(
  chatId: string,
  creatorId?: string,
): Promise<boolean> {
  const entitlements = await read();
  if (creatorId) {
    return hasActiveChatPass(entitlements);
  }
  if (hasActiveChatPass(entitlements)) {
    return true;
  }
  if (entitlements.qualifiedFreeChatIds.includes(chatId)) {
    return true;
  }
  if (entitlements.qualifiedFreeChatIds.length < PRICING.freeChatThreadsWithReply) {
    return true;
  }
  return false;
}

export async function purchaseChatHourPass(): Promise<PricingEntitlements> {
  const current = await read();
  const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const next = { ...current, chatPassExpiresAt: expires };
  await write(next);
  return next;
}

export function photoQuota(entitlements: PricingEntitlements) {
  const max = entitlements.photoPlanMax;
  const used = entitlements.photosUsed;
  const remaining = max > 0 ? Math.max(0, max - used) : 0;
  return { max, used, remaining };
}

export async function canSendChatPhoto(): Promise<boolean> {
  const entitlements = await read();
  const { max, remaining } = photoQuota(entitlements);
  return max > 0 && remaining > 0;
}

export async function registerPhotoSent(): Promise<PricingEntitlements> {
  const current = await read();
  const next = { ...current, photosUsed: current.photosUsed + 1 };
  await write(next);
  return next;
}

export async function purchasePhotoPlan(
  maxPhotos: PhotoPlanMax,
): Promise<PricingEntitlements> {
  const current = await read();
  const next = {
    ...current,
    photoPlanMax: maxPhotos,
    photosUsed: 0,
  };
  await write(next);
  return next;
}