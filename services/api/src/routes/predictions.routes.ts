
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', async (req, res, next) => {
  try {
    res.json({
      data: await prisma.prediction.findMany({
        include: { zone: true },
        orderBy: { createdAt: 'desc' },
        take: 100
      })
    });
  } catch(e) { next(e); }
});
export default router;
