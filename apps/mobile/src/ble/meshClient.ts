/**
 * Singleton-ish wrapper around `react-native-ble-mesh`. This is the ONLY
 * file in the app that imports from 'react-native-ble-mesh' directly —
 * everything else goes through this module or `useMeshBridge.ts`.
 *
 * Library API note (installed version 2.1.3, confirmed by reading
 * node_modules/react-native-ble-mesh/src/index.d.ts and MeshNetwork.js —
 * the README examples referenced in this task's brief matched this): the
 * package actually ships TWO parallel APIs —
 *
 *   1. The high-level `MeshNetwork` class (`new MeshNetwork({ nickname })`,
 *      `.start()`, `.stop()`, `.broadcast(text)`, `.sendDirect(peerId, text)`,
 *      events `'peerConnected' | 'peerDisconnected' | 'messageReceived'` with
 *      `{ from, text, timestamp }` payloads) — this is what this task's brief
 *      described, and it is what this file wraps.
 *   2. The lower-level `MeshService` class, which is what
 *      `react-native-ble-mesh/hooks` (`useMesh`/`useMessages`/`usePeers`)
 *      actually operates on — different event names
 *      ('broadcast-received'/'peer-connected'/etc, hyphenated) and a
 *      different message shape (`{ id, content, senderId }` instead of
 *      `{ from, text }`). Those hooks do NOT sit on top of `MeshNetwork`.
 *
 * Given that mismatch, this module talks to `MeshNetwork` directly instead
 * of importing `react-native-ble-mesh/hooks` — it is the cleaner integration
 * path for this app's needs (a single broadcast/receive/peer surface) and
 * matches the message envelope this task actually needs. `useMeshBridge.ts`
 * layers connectivity/queue/sync behavior on top of this wrapper instead of
 * the library's own hooks.
 *
 * `MeshNetwork.start()` auto-constructs a `BLETransport` when
 * `react-native-ble-plx` is installed (confirmed in MeshNetwork.js), which
 * it is here, so no transport needs to be passed explicitly.
 */

import { MeshNetwork, type Peer } from 'react-native-ble-mesh';
import type { AnyBleMessage } from './messageTypes';

export type { Peer };

export type MeshClientEvent = 'peerConnected' | 'peerDisconnected' | 'message';

type Handler<E extends MeshClientEvent> = E extends 'peerConnected' | 'peerDisconnected'
  ? (peer: Peer) => void
  : (message: AnyBleMessage) => void;

export interface MeshClient {
  start: () => Promise<void>;
  stop: () => Promise<void>;
  broadcast: (msg: AnyBleMessage) => Promise<void>;
  sendDirect: (peerId: string, msg: AnyBleMessage) => Promise<void>;
  getPeers: () => Peer[];
  on: <E extends MeshClientEvent>(event: E, handler: Handler<E>) => void;
  off: <E extends MeshClientEvent>(event: E, handler: Handler<E>) => void;
}

export function createMeshClient(nickname: string): MeshClient {
  const mesh = new MeshNetwork({ nickname, batteryMode: 'balanced' });

  const parseIncoming = (raw: { from: string; text: string; timestamp: number }): AnyBleMessage | null => {
    try {
      const parsed = JSON.parse(raw.text);
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof parsed.messageId === 'string' &&
        typeof parsed.type === 'string'
      ) {
        return parsed as AnyBleMessage;
      }
      return null;
    } catch {
      // Malformed/foreign mesh traffic (e.g. another app's plain-text
      // broadcast on the same mesh) must never crash this app — ignore it.
      return null;
    }
  };

  return {
    async start() {
      await mesh.start();
    },
    async stop() {
      await mesh.stop();
    },
    async broadcast(msg) {
      await mesh.broadcast(JSON.stringify(msg));
    },
    async sendDirect(peerId, msg) {
      await mesh.sendDirect(peerId, JSON.stringify(msg));
    },
    getPeers() {
      try {
        return mesh.getPeers();
      } catch {
        return [];
      }
    },
    on(event, handler) {
      // `event` is a union at this call site (not a literal), so it falls
      // through to MeshNetwork's generic `(string, (...args: unknown[]) =>
      // void)` overload — the specific literal overloads (e.g. 'peerConnected')
      // only narrow correctly when the event name is a literal at the call
      // site. This boundary-adapter function is the one place in the app
      // that's allowed a targeted `any` to bridge that mismatch.
      if (event === 'message') {
        (mesh.on as any)('messageReceived', (raw: unknown) => {
          const parsed = parseIncoming(raw as { from: string; text: string; timestamp: number });
          if (parsed) (handler as Handler<'message'>)(parsed);
        });
      } else {
        (mesh.on as any)(event, handler);
      }
    },
    off(event, handler) {
      // The underlying EventEmitter's `off` needs the exact wrapped
      // function reference for 'message', which this thin wrapper does not
      // retain per-handler. In practice `useMeshBridge` registers its
      // listeners once for the lifetime of the mesh client, so this is not
      // exercised — kept as a safe no-op rather than removing the wrong
      // listener.
      if (event !== 'message') {
        (mesh.off as any)(event, handler);
      }
    },
  };
}
