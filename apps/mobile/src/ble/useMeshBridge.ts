/**
 * The single hook screens use for BLE mesh + connectivity + offline queue
 * behavior. Backed by a module-level singleton (mesh client, peer list,
 * recent alerts/dispatches, connectivity) so multiple screens (Home, Flag,
 * Emergency, Tasks) mounting this hook simultaneously share one
 * `MeshNetwork` instance instead of each spinning up their own.
 */

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ObservationSubmit, IncidentCreate } from '@wariplus/shared-types';
import { createMeshClient, type MeshClient, type Peer } from './meshClient';
import { observationToBleMessage, incidentToBleMessage, makeAck } from './translate';
import { enqueue, markMeshAcked } from './queue';
import { syncQueueToServer } from './syncClient';
import { apiPost, getApiBaseUrl } from '../lib/apiClient';
import { getToken } from '../lib/authStore';
import { getNickname } from '../lib/profileStore';
import { isDemoModeSync } from '../lib/demoMode';
import { makeDemoPeers, makeDemoZoneAlert, makeDemoDispatch } from '../lib/demoData';
import type {
  AnyBleMessage,
  ZoneAlertMessage,
  DispatchMessage,
} from './messageTypes';

export type ConnectionState = 'online' | 'mesh-only' | 'offline';

const DEVICE_ID_KEY = 'wariplus.device.id';

async function getOrCreateSenderId(): Promise<string> {
  const existing = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (existing) return existing;
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  return id;
}

// ─── Module-level singleton state ───────────────────────────────────────────

interface BridgeState {
  isRunning: boolean;
  peers: Peer[];
  isInternetReachable: boolean;
  recentZoneAlerts: ZoneAlertMessage[];
  recentDispatches: DispatchMessage[];
}

let state: BridgeState = {
  isRunning: false,
  peers: [],
  isInternetReachable: false,
  recentZoneAlerts: [],
  recentDispatches: [],
};
const listeners = new Set<() => void>();

function setState(patch: Partial<BridgeState>): void {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): BridgeState {
  return state;
}

let client: MeshClient | null = null;
let sequence = 0;
let senderId: string | null = null;
let netInfoWired = false;

async function maybeBackgroundSync(): Promise<void> {
  if (!state.isInternetReachable) return;
  const token = await getToken();
  if (!token) return;
  await syncQueueToServer(getApiBaseUrl(), token);
}

function wireNetInfo(): void {
  if (netInfoWired || isDemoModeSync()) return;
  netInfoWired = true;
  NetInfo.addEventListener((netState) => {
    const reachable = Boolean(netState.isConnected && netState.isInternetReachable !== false);
    const wasReachable = state.isInternetReachable;
    setState({ isInternetReachable: reachable });
    if (reachable && !wasReachable) {
      void maybeBackgroundSync();
    }
  });
}

async function handleIncoming(msg: AnyBleMessage): Promise<void> {
  switch (msg.type) {
    case 'ZONE_ALERT':
      setState({ recentZoneAlerts: [msg, ...state.recentZoneAlerts].slice(0, 50) });
      break;
    case 'DISPATCH':
      setState({ recentDispatches: [msg, ...state.recentDispatches].slice(0, 50) });
      break;
    case 'ACK':
      await markMeshAcked(msg.payload.originalMessageId);
      break;
    case 'CROWD_OBSERVATION':
    case 'EMERGENCY':
      // Relaying a peer's message (not necessarily our own) — queue it for
      // eventual server sync regardless of who originated it.
      await enqueue(msg);
      await maybeBackgroundSync();
      break;
    default:
      break;
  }
}

async function ensureClient(): Promise<MeshClient> {
  wireNetInfo();
  if (client) return client;
  const nickname = (await getNickname()) ?? 'Dindi Leader';
  client = createMeshClient(nickname);

  client.on('peerConnected', () => setState({ peers: client!.getPeers() }));
  client.on('peerDisconnected', () => setState({ peers: client!.getPeers() }));
  client.on('message', (msg) => {
    void handleIncoming(msg);
  });

  return client;
}

let demoTimers: ReturnType<typeof setTimeout>[] = [];

function clearDemoTimers(): void {
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
}

/**
 * Demo Mode never touches the real `react-native-ble-mesh` native module
 * (which needs actual BLE hardware and can't run in Expo Go or a
 * simulator) — instead it fakes peers appearing and, a few seconds later,
 * a zone alert and a dispatch arriving, so the Flag/Tasks screens have
 * something real to show without any live backend or mesh hardware.
 */
function startDemoMesh(): void {
  setState({ isInternetReachable: true, isRunning: true, peers: makeDemoPeers() });
  clearDemoTimers();
  demoTimers.push(
    setTimeout(() => {
      void handleIncoming(makeDemoZoneAlert('H'));
    }, 3000)
  );
  demoTimers.push(
    setTimeout(() => {
      void handleIncoming(makeDemoDispatch());
    }, 6000)
  );
  demoTimers.push(
    setTimeout(() => {
      void handleIncoming(makeDemoZoneAlert('G'));
    }, 12000)
  );
}

async function startMesh(): Promise<void> {
  if (isDemoModeSync()) {
    startDemoMesh();
    return;
  }
  const c = await ensureClient();
  await c.start();
  senderId = senderId ?? (await getOrCreateSenderId());
  setState({ isRunning: true, peers: c.getPeers() });
}

async function stopMesh(): Promise<void> {
  if (isDemoModeSync()) {
    clearDemoTimers();
    setState({ isRunning: false, peers: [] });
    return;
  }
  if (client) await client.stop();
  setState({ isRunning: false, peers: [] });
}

async function sendObservationInternal(obs: ObservationSubmit): Promise<void> {
  if (state.isInternetReachable) {
    try {
      const token = await getToken();
      if (token) {
        await apiPost('/api/v1/observations', obs, token);
        return;
      }
    } catch {
      // Online attempt failed — fall through to the BLE/queue path.
    }
  }

  senderId = senderId ?? (await getOrCreateSenderId());
  sequence += 1;
  const msg = observationToBleMessage(obs, senderId, sequence);
  await enqueue(msg);
  try {
    const c = await ensureClient();
    await c.broadcast(msg);
  } catch {
    // Broadcast failure is fine — the item is already queued for sync/relay.
  }
}

async function sendEmergencyInternal(
  incident: IncidentCreate
): Promise<{ status: 'sent' | 'queued' | 'failed' }> {
  if (state.isInternetReachable) {
    try {
      const token = await getToken();
      if (token) {
        await apiPost('/api/v1/incidents', incident, token);
        return { status: 'sent' };
      }
    } catch {
      // Online attempt failed — fall through to the BLE/queue path.
    }
  }

  try {
    senderId = senderId ?? (await getOrCreateSenderId());
    sequence += 1;
    const msg = incidentToBleMessage(incident, senderId, sequence);
    await enqueue(msg);
    try {
      const c = await ensureClient();
      await c.broadcast(msg);
    } catch {
      // Still queued even if the immediate broadcast failed.
    }
    return { status: 'queued' };
  } catch {
    return { status: 'failed' };
  }
}

async function sendAckInternal(originalMessageId: string, zoneId: string): Promise<void> {
  if (isDemoModeSync()) {
    await markMeshAcked(originalMessageId);
    return;
  }
  senderId = senderId ?? (await getOrCreateSenderId());
  const msg = makeAck(originalMessageId, senderId, zoneId);
  try {
    const c = await ensureClient();
    await c.broadcast(msg);
  } catch {
    // Best-effort — an ACK that fails to send just means the peer retries.
  }
}

// ─── Public hook ─────────────────────────────────────────────────────────────

export interface UseMeshBridgeResult {
  isRunning: boolean;
  peers: Peer[];
  connectionState: ConnectionState;
  startMesh: () => Promise<void>;
  stopMesh: () => Promise<void>;
  sendObservation: (obs: ObservationSubmit) => Promise<void>;
  sendEmergency: (incident: IncidentCreate) => Promise<{ status: 'sent' | 'queued' | 'failed' }>;
  sendAck: (originalMessageId: string, zoneId: string) => Promise<void>;
  recentZoneAlerts: ZoneAlertMessage[];
  recentDispatches: DispatchMessage[];
}

export function useMeshBridge(): UseMeshBridgeResult {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const wired = useRef(false);

  useEffect(() => {
    if (wired.current) return;
    wired.current = true;
    if (isDemoModeSync()) {
      // Demo Mode always presents as "online" — screens shouldn't have to
      // wait for the user to tap "Start mesh" before demo data flows.
      setState({ isInternetReachable: true });
      return;
    }
    wireNetInfo();
  }, []);

  const connectionState: ConnectionState = snapshot.isInternetReachable
    ? 'online'
    : snapshot.isRunning
      ? 'mesh-only'
      : 'offline';

  return {
    isRunning: snapshot.isRunning,
    peers: snapshot.peers,
    connectionState,
    startMesh: useCallback(() => startMesh(), []),
    stopMesh: useCallback(() => stopMesh(), []),
    sendObservation: useCallback((obs: ObservationSubmit) => sendObservationInternal(obs), []),
    sendEmergency: useCallback((incident: IncidentCreate) => sendEmergencyInternal(incident), []),
    sendAck: useCallback((originalMessageId: string, zoneId: string) => sendAckInternal(originalMessageId, zoneId), []),
    recentZoneAlerts: snapshot.recentZoneAlerts,
    recentDispatches: snapshot.recentDispatches,
  };
}
