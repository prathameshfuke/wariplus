
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { observationSchema, bleSyncSchema } from '../schemas';
import { io } from '../socket';
import { Events } from '@wariplus/event-contracts';

const router = Router();
router.use(authenticate);

router.post('/', authorize('LEADER', 'VOLUNTEER'), validate(observationSchema), async (req, res, next) => {
  try {
    const data = req.body;
    let obs;
    if (data.bleMessageId) {
      obs = await prisma.crowdObservation.findUnique({ where: { bleMessageId: data.bleMessageId } });
      if (obs) return res.json({ data: { id: obs.id, deduplicated: true } });
    }
    
    // Assign leaderId if LEADER
    let leaderId = null;
    if (req.user!.role === 'LEADER') {
       const l = await prisma.leader.findUnique({ where: { userId: req.user!.id } });
       if (l) leaderId = l.id;
    }
    
    obs = await prisma.crowdObservation.create({
      data: { ...data, leaderId, observedAt: new Date(data.observedAt), syncedAt: new Date() }
    });
    
    io.to('admin').to(`zone:${obs.zoneId}`).emit(Events.ZONE_UPDATE, {
      zoneId: obs.zoneId,
      status: 'SAFE', // Simplified logic; worker calculates actual status later
      currentDensity: obs.observedDensityM2,
      leaderCount: 1,
      updatedAt: new Date().toISOString()
    });
    
    res.status(201).json({ data: { id: obs.id, deduplicated: false } });
  } catch(e) { next(e); }
});

router.post('/ble-sync', authorize('LEADER'), validate(bleSyncSchema), async (req, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({ where: { userId: req.user!.id } });
    const leaderId = leader?.id ?? null;

    let synced = 0;
    for (const data of req.body.observations) {
      if (!data.bleMessageId) continue;
      const exists = await prisma.crowdObservation.findUnique({ where: { bleMessageId: data.bleMessageId } });
      if (!exists) {
        const obs = await prisma.crowdObservation.create({
          data: { ...data, leaderId, observedAt: new Date(data.observedAt), syncedAt: new Date() }
        });

        io.to('admin').to(`zone:${obs.zoneId}`).emit(Events.ZONE_UPDATE, {
          zoneId: obs.zoneId,
          status: 'SAFE', // Simplified logic; worker calculates actual status later
          currentDensity: obs.observedDensityM2,
          leaderCount: 1,
          updatedAt: new Date().toISOString()
        });

        synced++;
      }
    }
    res.json({ data: { syncedCount: synced } });
  } catch(e) { next(e); }
});

export default router;
