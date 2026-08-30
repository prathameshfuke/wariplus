/**
 * Local leader profile — nickname (feeds the mesh identity), assigned zone
 * code, and language preference are all set from app/(tabs)/profile.tsx and
 * read by the Home screen and the BLE mesh bridge. Plain AsyncStorage is
 * sufficient here; nothing here needs server sync.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const NICKNAME_KEY = 'wariplus.profile.nickname';
const ZONE_KEY = 'wariplus.profile.zoneCode';

/** Zone codes per the PRD's route layout (A–H). */
export const ZONE_CODES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export type ZoneCode = (typeof ZONE_CODES)[number];

export async function getNickname(): Promise<string | null> {
  return AsyncStorage.getItem(NICKNAME_KEY);
}

export async function setNickname(value: string): Promise<void> {
  await AsyncStorage.setItem(NICKNAME_KEY, value);
}

export async function getZoneCode(): Promise<ZoneCode | null> {
  const value = await AsyncStorage.getItem(ZONE_KEY);
  return value && (ZONE_CODES as readonly string[]).includes(value) ? (value as ZoneCode) : null;
}

export async function setZoneCode(value: ZoneCode): Promise<void> {
  await AsyncStorage.setItem(ZONE_KEY, value);
}
