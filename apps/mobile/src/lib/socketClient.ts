/**
 * Socket.io client for the ONLINE path — separate from the BLE mesh.
 * Mirrors apps/dashboard/src/lib/socket.ts's connection pattern
 * (transports, reconnection options) for consistency across clients.
 */

import { io, Socket } from 'socket.io-client';
import { Events, type ZoneAlertPayload } from '@wariplus/event-contracts';

const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:4000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });
  }
  return socket;
}

export function onZoneAlert(handler: (payload: ZoneAlertPayload) => void): () => void {
  const s = getSocket();
  s.on(Events.ZONE_ALERT, handler);
  return () => s.off(Events.ZONE_ALERT, handler);
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
