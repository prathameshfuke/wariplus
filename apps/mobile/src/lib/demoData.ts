/**
 * Static/generated mock data for Demo Mode. Mirrors the shapes the real
 * API/mesh would produce (same `ZoneState`-like fields the dashboard's
 * `GET /api/v1/zones` returns, same `AnyBleMessage` envelope shape) so the
 * consuming code in apiClient.ts/useMeshBridge.ts can hand it straight to
 * screens with zero shape differences.
 */

import { Peer } from 'react-native-ble-mesh';
import type { ZoneAlertMessage, DispatchMessage } from '../ble/messageTypes';
import { DEFAULT_TTL, generateMessageId } from '../ble/messageTypes';

export interface DemoZone {
  zoneId: string;
  code: string;
  name: string;
  status: 'SAFE' | 'WARNING' | 'DANGER';
  predictedStatus: 'SAFE' | 'WARNING' | 'DANGER';
  currentDensity: number;
  safeCapacity: number;
  areaM2: number;
  activeLeaders: number;
  lastUpdatedAt: string;
}

const now = () => new Date().toISOString();

/** Mirrors the seed script's demo scenario: G rising, H in danger. */
export const DEMO_ZONES: DemoZone[] = [
  { zoneId: 'demo-zone-a', code: 'A', name: 'Alandi Origin', status: 'SAFE', predictedStatus: 'SAFE', currentDensity: 0.6, safeCapacity: 25000, areaM2: 5000, activeLeaders: 7, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-b', code: 'B', name: 'Pune Corridor', status: 'SAFE', predictedStatus: 'SAFE', currentDensity: 0.6, safeCapacity: 60000, areaM2: 15000, activeLeaders: 22, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-c', code: 'C', name: 'Pune-Saswad Corridor', status: 'SAFE', predictedStatus: 'SAFE', currentDensity: 0.6, safeCapacity: 50000, areaM2: 12000, activeLeaders: 18, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-d', code: 'D', name: 'Saswad-Jejuri Corridor', status: 'SAFE', predictedStatus: 'SAFE', currentDensity: 0.7, safeCapacity: 45000, areaM2: 11000, activeLeaders: 15, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-e', code: 'E', name: 'Jejuri-Lonand Halt', status: 'SAFE', predictedStatus: 'SAFE', currentDensity: 0.9, safeCapacity: 40000, areaM2: 9000, activeLeaders: 12, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-f', code: 'F', name: 'Lonand-Phaltan Corridor', status: 'SAFE', predictedStatus: 'WARNING', currentDensity: 1.4, safeCapacity: 35000, areaM2: 8000, activeLeaders: 10, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-g', code: 'G', name: 'Phaltan-Natepute Corridor', status: 'WARNING', predictedStatus: 'WARNING', currentDensity: 2.9, safeCapacity: 30000, areaM2: 7000, activeLeaders: 9, lastUpdatedAt: now() },
  { zoneId: 'demo-zone-h', code: 'H', name: 'Natepute-Pandharpur Convergence', status: 'DANGER', predictedStatus: 'DANGER', currentDensity: 3.6, safeCapacity: 28000, areaM2: 6000, activeLeaders: 14, lastUpdatedAt: now() },
];

export function demoZoneIdForCode(code: string): string | null {
  return DEMO_ZONES.find((z) => z.code === code)?.zoneId ?? null;
}

/** A handful of fake nearby leader devices, for the mesh peer list. */
export function makeDemoPeers(): Peer[] {
  return [
    new Peer({ id: 'demo-peer-1', name: 'Leader - Ashok (Zone G)', rssi: -52, hopCount: 1 }),
    new Peer({ id: 'demo-peer-2', name: 'Leader - Sunita (Zone H)', rssi: -61, hopCount: 1 }),
    new Peer({ id: 'demo-peer-3', name: 'Leader - Vinayak (Zone F)', rssi: -70, hopCount: 2 }),
  ];
}

let seq = 0;

export function makeDemoZoneAlert(zoneCode: 'G' | 'H' = 'H'): ZoneAlertMessage {
  seq += 1;
  const zone = DEMO_ZONES.find((z) => z.code === zoneCode)!;
  const isDanger = zone.status === 'DANGER';
  return {
    messageId: generateMessageId(),
    senderId: 'demo-control-room',
    zoneId: zone.zoneId,
    timestamp: now(),
    sequence: seq,
    type: 'ZONE_ALERT',
    ttl: DEFAULT_TTL,
    payload: {
      zoneId: zone.zoneId,
      alertType: isDanger ? 'DANGER_PREDICTED' : 'WARNING_PREDICTED',
      predictedStatus: zone.status,
      message: isDanger
        ? `Zone ${zone.code} (${zone.name}) is predicted to breach DANGER capacity within 15 minutes.`
        : `Zone ${zone.code} (${zone.name}) crowd density is rising — WARNING threshold reached.`,
      triggeredAt: now(),
    },
  };
}

export function makeDemoDispatch(): DispatchMessage {
  seq += 1;
  const zone = DEMO_ZONES.find((z) => z.code === 'H')!;
  return {
    messageId: generateMessageId(),
    senderId: 'demo-control-room',
    zoneId: zone.zoneId,
    timestamp: now(),
    sequence: seq,
    type: 'DISPATCH',
    ttl: DEFAULT_TTL,
    payload: {
      dispatchId: 'demo-dispatch-1',
      resourceId: 'demo-ambulance-02',
      resourceType: 'AMBULANCE',
      etaMinutes: 6,
      message: 'Ambulance-02 en route to Zone H for a reported medical incident.',
    },
  };
}
