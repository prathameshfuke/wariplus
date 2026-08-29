
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { lostFoundCreateSchema } from '../schemas';
import { io } from '../socket';
import { Events } from '@wariplus/event-contracts';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const lf = await prisma.lostFoundCase.findMany({
      include: { zone: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ data: lf });
  } catch(e) { next(e); }
});

router.post('/', validate(lostFoundCreateSchema), async (req, res, next) => {
  try {
    const lf = await prisma.lostFoundCase.create({ data: req.body });
    res.status(201).json({ data: lf });
  } catch(e) { next(e); }
});

router.patch('/:id', authorize('ADMIN'), validate(z.object({ status: z.enum(['OPEN', 'FOUND', 'CLOSED']) })), async (req, res, next) => {
  try {
    const lf = await prisma.lostFoundCase.update({ where: { id: String(req.params.id) }, data: req.body });
    if (req.body.status === 'FOUND' && lf.bleTag) {
      io.to('admin').emit(Events.LOSTFOUND_MATCH, { caseId: lf.id, bleTag: lf.bleTag, matchedAt: new Date().toISOString() });
    }
    res.json({ data: lf });
  } catch(e) { next(e); }
});

export default router;
