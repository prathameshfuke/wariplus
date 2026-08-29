
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { trainingSchema } from '../schemas';

const router = Router();
router.use(authenticate);
router.post('/', authorize('ADMIN'), validate(trainingSchema), async (req, res, next) => {
  try {
    const tr = await prisma.trainingRecord.create({ data: { ...req.body, timestamp: new Date(req.body.timestamp) } });
    res.status(201).json({ data: { id: tr.id } });
  } catch(e) { next(e); }
});
export default router;
