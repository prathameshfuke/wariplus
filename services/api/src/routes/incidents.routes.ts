
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { incidentCreateSchema, incidentPatchSchema, bleIncidentSyncSchema } from '../schemas';
import { io } from '../socket';
import { Events } from '@wariplus/event-contracts';

const router = Router();
router.use(authenticate);

router.post('/', validate(incidentCreateSchema), async (req, res, next) => {
  try {
    let reporterId = null;
    if (req.user!.role === 'LEADER') {
       const l = await prisma.leader.findUnique({ where: { userId: req.user!.id } });
       if (l) reporterId = l.id;
    }
    const incident = await prisma.incident.create({ data: { ...req.body, reporterId } });
    
    io.to('admin').to(`zone:${incident.zoneId}`).emit(Events.INCIDENT_NEW, {
      incidentId: incident.id, zoneId: incident.zoneId, type: incident.type, severity: incident.severity,
      description: incident.description, createdAt: incident.createdAt.toISOString()
    });
    
    res.status(201).json({ data: incident });
  } catch(e) { next(e); }
});

// BLE-relayed emergency incidents (mesh relay when cellular is down),
// mirroring the observations '/ble-sync' route: batch insert with per-item
// dedup by bleMessageId, reporterId set from the authenticated leader.
router.post('/ble-sync', authorize('LEADER'), validate(bleIncidentSyncSchema), async (req, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({ where: { userId: req.user!.id } });
    const reporterId = leader?.id ?? null;

    let synced = 0;
    for (const data of req.body.incidents) {
      if (data.bleMessageId) {
        const existing = await prisma.incident.findUnique({ where: { bleMessageId: data.bleMessageId } });
        if (existing) continue;
      }

      const incident = await prisma.incident.create({ data: { ...data, reporterId } });

      io.to('admin').to(`zone:${incident.zoneId}`).emit(Events.INCIDENT_NEW, {
        incidentId: incident.id, zoneId: incident.zoneId, type: incident.type, severity: incident.severity,
        description: incident.description, createdAt: incident.createdAt.toISOString()
      });

      synced++;
    }
    res.json({ data: { syncedCount: synced } });
  } catch(e) { next(e); }
});

router.get('/', async (req, res, next) => {
  try {
    const incs = await prisma.incident.findMany({
      include: {
        zone: true,
        dispatches: {
          include: { resource: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ data: incs });
  } catch(e) { next(e); }
});

router.patch('/:id', authorize('ADMIN'), validate(incidentPatchSchema), async (req, res, next) => {
  try {
    const { status, description } = req.body;
    const data: any = { status, description };
    if (status === 'RESOLVED') data.resolvedAt = new Date();
    
    const incident = await prisma.incident.update({ where: { id: String(req.params.id) }, data });
    
    if (status === 'RESOLVED') {
      io.to('admin').to(`zone:${incident.zoneId}`).emit(Events.INCIDENT_RESOLVED, {
        incidentId: incident.id, zoneId: incident.zoneId, resolvedAt: incident.resolvedAt!.toISOString()
      });
    } else {
      io.to('admin').to(`zone:${incident.zoneId}`).emit(Events.INCIDENT_UPDATED, {
        incidentId: incident.id, zoneId: incident.zoneId, status: incident.status, updatedAt: incident.updatedAt.toISOString()
      });
    }
    
    res.json({ data: incident });
  } catch(e) { next(e); }
});

export default router;
