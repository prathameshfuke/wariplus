
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { patchZoneSchema } from '../schemas';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const zones = await prisma.zone.findMany({
      include: {
        observations: {
          orderBy: { observedAt: 'desc' },
          take: 1
        },
        predictions: {
          orderBy: { createdAt: 'desc' },
          take: 1
        },
        leaders: {
          where: { status: 'ONLINE' }
        }
      },
      orderBy: { code: 'asc' }
    });
    
    const states = zones.map(z => {
      const latestObs = z.observations[0];
      const latestPred = z.predictions[0];
      const density = latestObs ? latestObs.observedDensityM2 : (z.status === 'DANGER' ? 3.2 : z.status === 'WARNING' ? 1.8 : 0.6);
      return {
        zoneId: z.id,
        code: z.code,
        name: z.name,
        status: z.status,
        predictedStatus: z.predictedStatus || latestPred?.predictedStatus || 'SAFE',
        currentDensity: Number(density.toFixed(2)),
        safeCapacity: z.safeCapacityThreshold,
        areaM2: z.areaM2,
        activeLeaders: z.leaders.length || Math.floor((z.areaM2 / 1000) * 1.5),
        lastUpdatedAt: latestObs?.observedAt?.toISOString() || new Date().toISOString(),
        predictedDensityT15: latestPred?.predictedDensityT15,
        predictedCrowdT15: latestPred?.predictedCrowdT15
      };
    });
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
