/**
 * Offline outbound BLE message queue, backed by a single AsyncStorage key
 * holding a JSON array. Simplest-correct approach for this scope — no
 * on-device DB needed.
 *
 * Two independent flags per item: `meshAcked` (a peer on the mesh confirmed
 * receipt via an ACK message) and `serverSynced` (the item reached the
 * server, via ble-sync or otherwise). These are genuinely distinct states —
 * a message can be mesh-delivered long before the device (or the relaying
 * peer) ever reaches the internet, or vice versa if this device is online
 * but has no mesh peers at all.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnyBleMessage } from './messageTypes';

const STORAGE_KEY = 'wariplus.ble.queue';

export interface QueuedItem {
  message: AnyBleMessage;
  meshAcked: boolean;
  serverSynced: boolean;
  enqueuedAt: string; // ISO-8601
}

async function readAll(): Promise<QueuedItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QueuedItem[]) : [];
  } catch {
    // Corrupt/unreadable storage should never crash the app — treat as empty.
    return [];
  }
}

async function writeAll(items: QueuedItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/** Adds a message to the queue (unless its messageId is already queued). */
export async function enqueue(msg: AnyBleMessage): Promise<void> {
  const items = await readAll();
  if (items.some((item) => item.message.messageId === msg.messageId)) return;
  items.push({ message: msg, meshAcked: false, serverSynced: false, enqueuedAt: new Date().toISOString() });
  await writeAll(items);
}

/**
 * Non-destructive read of every queued item (message + sync/ack state).
 * Use this from `syncClient.ts` — only `markSynced`/`markMeshAcked` should
 * ever mutate an item's state.
 */
export async function peekAll(): Promise<QueuedItem[]> {
  return readAll();
}

/**
 * Destructive read: returns every queued message and empties the queue.
 * Part of the requested queue.ts surface; not used by the sync path (which
 * needs a non-destructive read so failed items stay queued for retry).
 */
export async function dequeueAll(): Promise<AnyBleMessage[]> {
  const items = await readAll();
  await writeAll([]);
  return items.map((item) => item.message);
}

export async function markSynced(messageId: string): Promise<void> {
  const items = await readAll();
  let changed = false;
  const next = items.map((item) => {
    if (item.message.messageId === messageId && !item.serverSynced) {
      changed = true;
      return { ...item, serverSynced: true };
    }
    return item;
  });
  if (changed) await writeAll(next);
}

export async function markMeshAcked(messageId: string): Promise<void> {
  const items = await readAll();
  let changed = false;
  const next = items.map((item) => {
    if (item.message.messageId === messageId && !item.meshAcked) {
      changed = true;
      return { ...item, meshAcked: true };
    }
    return item;
  });
  if (changed) await writeAll(next);
}
