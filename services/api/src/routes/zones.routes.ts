
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { patchZoneSchema } from '../schemas';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const zones = await prisma.zone.findMany();
    // Normally compute ZoneState with active leaders/density. Stub for now.
    const states = zones.map(z => ({
      zoneId: z.id, code: z.code, name: z.name, status: z.status, predictedStatus: z.predictedStatus,
      currentDensity: 0, safeCapacity: z.safeCapacityThreshold, areaM2: z.areaM2,
      activeLeaders: 0, lastUpdatedAt: new Date().toISOString()
    }));
    res.json({ data: states });
  } catch(e) { next(e); }
});

router.get('/alerts', async (req, res, next) => {
  try {
    const predictions = await prisma.prediction.findMany({
      where: { predictedStatus: { in: ['WARNING', 'DANGER'] } },
      orderBy: { createdAt: 'desc' },
      distinct: ['zoneId']
    });
    res.json({ data: predictions });
  } catch(e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const z = await prisma.zone.findUnique({ where: { id: String(req.params.id) } });
    if(!z) return res.status(404).json({ error: 'NOT_FOUND' });
    res.json({ data: z });
  } catch(e) { next(e); }
});

router.patch('/:id', authorize('ADMIN'), validate(patchZoneSchema), async (req, res, next) => {
  try {
    const z = await prisma.zone.update({ where: { id: String(req.params.id) }, data: req.body });
    res.json({ data: z });
  } catch(e) { next(e); }
});
export default router;
