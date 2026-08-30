/**
 * Thin authenticated sync client: pushes the offline BLE queue up to the
 * server once connectivity is available. Non-destructive — items are only
 * marked synced after the server confirms acceptance; failed items stay
 * queued for the next retry.
 */

import { peekAll, markSynced, type QueuedItem } from './queue';
import { bleMessageToObservation, bleMessageToIncident } from './translate';
import type { CrowdObservationMessage, EmergencyMessage } from './messageTypes';

export interface SyncResult {
  synced: number;
  failed: number;
}

async function postJson(apiBaseUrl: string, path: string, token: string, body: unknown): Promise<boolean> {
  try {
    const res = await fetch(`${apiBaseUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncQueueToServer(apiBaseUrl: string, token: string): Promise<SyncResult> {
  const items = await peekAll();
  const unsynced = items.filter((item) => !item.serverSynced);

  let synced = 0;
  let failed = 0;

  const observationItems = unsynced.filter(
    (item): item is QueuedItem & { message: CrowdObservationMessage } =>
      item.message.type === 'CROWD_OBSERVATION'
  );
  const emergencyItems = unsynced.filter(
    (item): item is QueuedItem & { message: EmergencyMessage } => item.message.type === 'EMERGENCY'
  );
  // ZONE_ALERT / DISPATCH / ACK are mesh-internal only — they don't need
  // server persistence, so there is nothing to sync for them. Mark them
  // synced (no-op) so they don't keep showing up as "pending sync".
  const meshOnlyItems = unsynced.filter(
    (item) => item.message.type === 'ZONE_ALERT' || item.message.type === 'DISPATCH' || item.message.type === 'ACK'
  );
  for (const item of meshOnlyItems) {
    await markSynced(item.message.messageId);
  }

  if (observationItems.length > 0) {
    const observations = observationItems.map((item) => bleMessageToObservation(item.message));
    const ok = await postJson(apiBaseUrl, '/api/v1/observations/ble-sync', token, { observations });
    if (ok) {
      for (const item of observationItems) {
        await markSynced(item.message.messageId);
      }
      synced += observationItems.length;
    } else {
      failed += observationItems.length;
    }
  }

  if (emergencyItems.length > 0) {
    const incidents = emergencyItems.map((item) => bleMessageToIncident(item.message));
    const ok = await postJson(apiBaseUrl, '/api/v1/incidents/ble-sync', token, { incidents });
    if (ok) {
      for (const item of emergencyItems) {
        await markSynced(item.message.messageId);
      }
      synced += emergencyItems.length;
    } else {
      failed += emergencyItems.length;
    }
  }

  return { synced, failed };
}
