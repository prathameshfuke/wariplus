/**
 * Resolves the leader's self-assigned zone code (a letter A–H, stored
 * locally by profileStore.ts) to the actual `Zone.id` (a cuid) the API and
 * Prisma schema use as the real foreign key. `GET /api/v1/zones` is the only
 * endpoint that exposes this mapping (see services/api/src/routes/zones.routes.ts,
 * which returns `{ zoneId, code, ... }` per zone) — everywhere in the app
 * that needs to submit a zoneId to the server (emergency reports, lost-found
 * reports, observations) must resolve through here first, never send the
 * bare letter code as if it were the id.
 *
 * Cached in-memory for the process lifetime once fetched — the zone list is
 * effectively static (admin-configured), so refetching on every submission
 * would be wasteful.
 */

import { apiGet } from './apiClient';
import { getToken } from './authStore';
import type { ZoneCode } from './profileStore';

interface ZoneListItem {
  zoneId: string;
  code: string;
}

let cache: Map<string, string> | null = null;
let inflight: Promise<Map<string, string>> | null = null;

async function loadZoneMap(): Promise<Map<string, string>> {
  const token = await getToken();
  if (!token) return new Map();
  const zones = await apiGet<ZoneListItem[]>('/api/v1/zones', token);
  const map = new Map<string, string>();
  for (const z of zones) map.set(z.code, z.zoneId);
  return map;
}

/** Resolves a zone letter code (e.g. "A") to its real Zone.id, or null if unresolvable. */
export async function resolveZoneId(code: ZoneCode | null): Promise<string | null> {
  if (!code) return null;
  if (!cache) {
    if (!inflight) {
      inflight = loadZoneMap().catch(() => new Map<string, string>());
    }
    cache = await inflight;
    inflight = null;
  }
  return cache.get(code) ?? null;
}

/** Call after login or when the zone list may have changed, to force a refetch. */
export function invalidateZoneCache(): void {
  cache = null;
  inflight = null;
}
