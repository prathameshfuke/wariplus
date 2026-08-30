/**
 * WariPlus BLE mesh message envelope + payload types.
 *
 * Mirrors MASTER_CONTEXT.md's BLE message envelope exactly:
 *   { messageId, senderId, zoneId, timestamp, sequence, type, ttl, payload }
 *
 * Scope is deliberately restricted to 5 message types — CROWD_OBSERVATION,
 * ZONE_ALERT, EMERGENCY, DISPATCH, ACK. Do NOT add LOST_PERSON/FOUND_PERSON/
 * SYNC_REQUEST/SYNC_RESPONSE or any file-transfer/channel/panic-wipe message
 * types, even though the underlying `react-native-ble-mesh` library supports
 * building such things at a lower level.
 */

import type {
  IncidentType,
  Severity,
  ResourceType,
} from '@wariplus/shared-types';
import type { ZoneAlertPayload as EventZoneAlertPayload } from '@wariplus/event-contracts';

export type BleMessageType =
  | 'CROWD_OBSERVATION'
  | 'ZONE_ALERT'
  | 'EMERGENCY'
  | 'DISPATCH'
  | 'ACK';

/** Default time-to-live (max hop count) for a broadcast mesh message. */
export const DEFAULT_TTL = 5;

export interface BleMessage<T extends BleMessageType, P = unknown> {
  messageId: string;
  senderId: string;
  zoneId: string;
  timestamp: string; // ISO-8601
  sequence: number;
  type: T;
  ttl: number;
  payload: P;
}

// ─── Payload shapes ──────────────────────────────────────────────────────────

/**
 * Mirrors ObservationSubmit, minus fields already implied by the envelope
 * (zoneId, observedAt <- timestamp) or fixed by the BLE origin (source,
 * bleMessageId <- messageId).
 */
export interface CrowdObservationPayload {
  observedCrowdCount: number;
  observedDensityM2: number;
  reportingCoverage?: number;
  leaderPingCount?: number;
  estimatedGroupSize?: number;
  inflow?: number;
  outflow?: number;
  meanVelocityMps?: number;
  weather?: string;
  temperatureC?: number;
}

/**
 * Mirrors IncidentCreate, minus zoneId (implied by the envelope).
 */
export interface EmergencyPayload {
  type: IncidentType;
  severity: Severity;
  description?: string;
  lat?: number;
  lng?: number;
}

/** Shape-compatible alias of the event-contracts ZoneAlertPayload. */
export type ZoneAlertPayload = EventZoneAlertPayload;

/** Simple dispatch notice relayed over the mesh. */
export interface DispatchPayload {
  dispatchId?: string;
  incidentId?: string;
  resourceId: string;
  resourceType?: ResourceType;
  etaMinutes?: number;
  message?: string;
}

export interface AckPayload {
  originalMessageId: string;
}

export type CrowdObservationMessage = BleMessage<'CROWD_OBSERVATION', CrowdObservationPayload>;
export type ZoneAlertMessage = BleMessage<'ZONE_ALERT', ZoneAlertPayload>;
export type EmergencyMessage = BleMessage<'EMERGENCY', EmergencyPayload>;
export type DispatchMessage = BleMessage<'DISPATCH', DispatchPayload>;
export type AckMessage = BleMessage<'ACK', AckPayload>;

export type AnyBleMessage =
  | CrowdObservationMessage
  | ZoneAlertMessage
  | EmergencyMessage
  | DispatchMessage
  | AckMessage;

/**
 * Lightweight, dependency-free unique id generator. Good enough for a BLE
 * message/dedup key — does not need to be cryptographically strong, just
 * unique-enough within this device's message stream.
 */
export function generateMessageId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${rand}`;
}
