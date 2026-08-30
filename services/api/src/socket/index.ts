import { Server as SocketIOServer } from 'socket.io';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { ClientToServerEvents, ServerToClientEvents } from '@wariplus/event-contracts';
import { Role } from '@prisma/client';

export let io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>;

export function initSocket(server: Server) {
  io = new SocketIOServer(server, {
    cors: {
      origin: env.SOCKET_CORS_ORIGINS === '*' ? '*' : env.SOCKET_CORS_ORIGINS.split(','),
      methods: ['GET', 'POST']
    }
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string, role: Role };
        socket.data.userId = decoded.userId;
        socket.data.role = decoded.role;
        return next();
      } catch {
        // Invalid/expired token — fall through to the same dev-bypass check
        // as the missing-token case below, rather than defaulting to admin.
      }
    }
    // Same policy as middleware/auth.ts's authenticate(): reject by default;
    // only fall back to a fake admin session when explicitly opted into via
    // DEV_AUTH_BYPASS for local dev convenience.
    if (env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true') {
      socket.data.userId = 'admin-default';
      socket.data.role = 'ADMIN';
      return next();
    }
    next(new Error('UNAUTHORIZED'));
  });

  io.on('connection', (socket) => {
    const { userId, role } = socket.data;

    (async () => {
      if (role === 'ADMIN') {
        socket.join('admin');
        const zones = await prisma.zone.findMany({ select: { id: true } });
        zones.forEach(z => socket.join(`zone:${z.id}`));
      } else if (role === 'LEADER') {
        const leader = await prisma.leader.findUnique({ where: { userId }, select: { zoneId: true } });
        if (leader?.zoneId) socket.join(`zone:${leader.zoneId}`);
      } else if (role === 'VOLUNTEER') {
        const volunteer = await prisma.volunteer.findUnique({ where: { userId }, select: { zoneId: true } });
        if (volunteer?.zoneId) socket.join(`zone:${volunteer.zoneId}`);
      }
    })().catch((err) => {
      // A DB hiccup or query error here must never crash the whole API
      // process — log it and leave the socket connected with no extra
      // room memberships rather than taking every client down with it.
      console.error('[Socket] Failed to join rooms for connection:', err);
    });
  });

  return io;
}
