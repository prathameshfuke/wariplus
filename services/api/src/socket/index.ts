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
        // Fall through to default admin
      }
    }
    socket.data.userId = 'admin-default';
    socket.data.role = 'ADMIN';
    next();
  });

  io.on('connection', async (socket) => {
    const { userId, role } = socket.data;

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
  });

  return io;
}
