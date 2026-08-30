/**
 * Pure translation functions between the BLE mesh message envelope and the
 * API's shared-types schemas. No side effects, no I/O — this is the seam
 * between the mesh library and the server contract, so correctness here
 * matters more than anywhere else in the BLE module.
 */

import type { ObservationSubmit, IncidentCreate } from '@wariplus/shared-types';
import {
  DEFAULT_TTL,
  generateMessageId,
  type BleMessage,
  type CrowdObservationMessage,
  type EmergencyMessage,
  type AckMessage,
  type CrowdObservationPayload,
  type EmergencyPayload,
} from './messageTypes';

/**
 * IncidentCreate (packages/shared-types) does not carry a `bleMessageId`
 * field, but the API's incidentCreateSchema/bleIncidentSyncSchema (see
 * services/api/src/schemas.ts) accept one for dedup. This local extension
 * avoids touching the shared package (out of scope for this workstream).
 */
export type IncidentCreateWithBle = IncidentCreate & { bleMessageId?: string };

export function observationToBleMessage(
  obs: ObservationSubmit,
  senderId: string,
  sequence: number
): CrowdObservationMessage {
  const payload: CrowdObservationPayload = {
    observedCrowdCount: obs.observedCrowdCount,
    observedDensityM2: obs.observedDensityM2,
    reportingCoverage: obs.reportingCoverage,
    leaderPingCount: obs.leaderPingCount,
    estimatedGroupSize: obs.estimatedGroupSize,
    inflow: obs.inflow,
    outflow: obs.outflow,
    meanVelocityMps: obs.meanVelocityMps,
    weather: obs.weather,
    temperatureC: obs.temperatureC,
  };

  return {
    messageId: generateMessageId(),
    senderId,
    zoneId: obs.zoneId,
    timestamp: obs.observedAt,
    sequence,
    type: 'CROWD_OBSERVATION',
    ttl: DEFAULT_TTL,
    payload,
  };
}

export function bleMessageToObservation(msg: CrowdObservationMessage): ObservationSubmit {
  const { payload } = msg;
  return {
    zoneId: msg.zoneId,
    observedCrowdCount: payload.observedCrowdCount,
    observedDensityM2: payload.observedDensityM2,
    reportingCoverage: payload.reportingCoverage,
    leaderPingCount: payload.leaderPingCount,
    estimatedGroupSize: payload.estimatedGroupSize,
    inflow: payload.inflow,
    outflow: payload.outflow,
    meanVelocityMps: payload.meanVelocityMps,
    weather: payload.weather,
    temperatureC: payload.temperatureC,
    source: 'BLE',
    bleMessageId: msg.messageId,
    observedAt: msg.timestamp,
  };
}

export function incidentToBleMessage(
  incident: IncidentCreate,
  senderId: string,
  sequence: number
): EmergencyMessage {
  const payload: EmergencyPayload = {
    type: incident.type,
    severity: incident.severity,
    description: incident.description,
    lat: incident.lat,
    lng: incident.lng,
  };

  return {
    messageId: generateMessageId(),
    senderId,
    zoneId: incident.zoneId,
    timestamp: new Date().toISOString(),
    sequence,
    type: 'EMERGENCY',
    ttl: DEFAULT_TTL,
    payload,
  };
}

export function bleMessageToIncident(msg: EmergencyMessage): IncidentCreateWithBle {
  const { payload } = msg;
  return {
    zoneId: msg.zoneId,
    type: payload.type,
    severity: payload.severity,
    description: payload.description,
    lat: payload.lat,
    lng: payload.lng,
    bleMessageId: msg.messageId,
  };
}

export function makeAck(originalMessageId: string, senderId: string, zoneId: string): AckMessage {
  return {
    messageId: generateMessageId(),
    senderId,
    zoneId,
    timestamp: new Date().toISOString(),
    sequence: 0,
    type: 'ACK',
    ttl: DEFAULT_TTL,
    payload: { originalMessageId },
  };
}

// Re-exported for convenience so callers don't need to reach into
// messageTypes.ts just to type a generic BleMessage.
export type { BleMessage };
