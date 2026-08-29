
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { resourceCreateSchema, resourcePatchSchema } from '../schemas';
import { io } from '../socket';
import { Events } from '@wariplus/event-contracts';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const resources = await prisma.resource.findMany({
      include: { zone: true },
      orderBy: { label: 'asc' }
    });
    res.json({ data: resources });
  } catch(e) { next(e); }
});

router.post('/', authorize('ADMIN'), validate(resourceCreateSchema), async (req, res, next) => {
  try {
    const r = await prisma.resource.create({ data: req.body });
    res.status(201).json({ data: r });
  } catch(e) { next(e); }
});

router.patch('/:id', authorize('ADMIN'), validate(resourcePatchSchema), async (req, res, next) => {
  try {
    const r = await prisma.resource.update({ where: { id: String(req.params.id) }, data: req.body });
    io.to('admin').emit(Events.RESOURCE_UPDATED, { resourceId: r.id, zoneId: r.zoneId, status: r.status });
    res.json({ data: r });
  } catch(e) { next(e); }
});

export default router;
