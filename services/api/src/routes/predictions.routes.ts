
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', async (req, res, next) => {
  try { res.json({ data: await prisma.prediction.findMany({ where: req.query as any, orderBy: { createdAt: 'desc' } }) }); } catch(e) { next(e); }
});
export default router;
