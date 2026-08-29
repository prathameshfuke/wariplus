
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { connectivityHeartbeatSchema } from '../schemas';
import { io } from '../socket';
import { Events } from '@wariplus/event-contracts';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const events = await prisma.connectivityEvent.findMany({
      include: { zone: true },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    const leaders = await prisma.leader.findMany({
      include: { zone: true, user: true, dindi: true },
      orderBy: { lastPingAt: 'desc' }
    });
    res.json({ data: { events, leaders } });
  } catch(e) { next(e); }
});

router.post('/heartbeat', authorize('LEADER'), validate(connectivityHeartbeatSchema), async (req, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({ where: { userId: req.user!.id } });
    if (!leader) return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a leader' });
    
    const ev = await prisma.connectivityEvent.create({ data: { ...req.body, leaderId: leader.id } });
    await prisma.leader.update({ where: { id: leader.id }, data: { lastPingAt: new Date(), status: 'ONLINE' } });
    
    io.to('admin').emit(Events.CONNECTIVITY_UPDATED, { zoneId: ev.zoneId, leaderId: ev.leaderId, channel: ev.channel, status: ev.status, rssi: ev.rssi });
    res.json({ data: { received: true } });
  } catch(e) { next(e); }
});

export default router;
