import AsyncStorage from '@react-native-async-storage/async-storage';
import { CREATOR, creatorShareFromGross } from '../constants/creator';
import { STORAGE_KEYS } from './keys';

async function readMap(): Promise<Record<string, number>> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.creatorEarnings);
  return raw ? (JSON.parse(raw) as Record<string, number>) : {};
}

async function writeMap(map: Record<string, number>): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.creatorEarnings, JSON.stringify(map));
}

export async function addCreatorEarning(
  creatorId: string,
  grossInr: number,
): Promise<number> {
  const share = creatorShareFromGross(grossInr);
  const map = await readMap();
  map[creatorId] = (map[creatorId] ?? 0) + share;
  await writeMap(map);
  return share;
}

export async function getCreatorEarnings(creatorId: string): Promise<number> {
  const map = await readMap();
  return map[creatorId] ?? 0;
}

export function creatorCommissionLabel(): string {
  return `${CREATOR.creatorSharePercent}% to creator · ${CREATOR.platformCommissionPercent}% platform`;
}