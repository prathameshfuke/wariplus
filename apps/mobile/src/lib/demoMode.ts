/**
 * Demo Mode — a self-contained simulator so the app can show every feature
 * (zones, mesh peers, zone alerts, emergency reporting, dispatches) without
 * a live, always-on backend. This exists because the real backend's
 * always-on predictive worker costs money to host continuously, and the
 * product still needs to be demoable without that cost.
 *
 * Design constraint: every screen keeps consuming the exact same hooks/
 * functions it already used (`useMeshBridge`, `apiGet`/`apiPost`,
 * `resolveZoneId`) — demo mode only swaps what those functions return
 * internally. No screen file needs to know demo mode exists.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const DEMO_MODE_KEY = 'wariplus.demoMode';

let cached: boolean | null = null;

/** Synchronous read of the last-known demo-mode state (defaults false until loaded). */
export function isDemoModeSync(): boolean {
  return cached ?? false;
}

export async function isDemoMode(): Promise<boolean> {
  if (cached !== null) return cached;
  try {
    const stored = await AsyncStorage.getItem(DEMO_MODE_KEY);
    cached = stored === 'true';
  } catch {
    cached = false;
  }
  return cached;
}

export async function setDemoMode(enabled: boolean): Promise<void> {
  cached = enabled;
  try {
    await AsyncStorage.setItem(DEMO_MODE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Best-effort persistence only.
  }
}
