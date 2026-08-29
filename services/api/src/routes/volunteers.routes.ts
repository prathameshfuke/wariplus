
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    res.json({
      data: await prisma.volunteer.findMany({
        include: { user: true, zone: true, tasks: true },
        orderBy: { createdAt: 'desc' }
      })
    });
  } catch(e) { next(e); }
});
router.patch('/:id', authorize('ADMIN'), async (req, res, next) => {
  try { res.json({ data: await prisma.volunteer.update({ where: { id: String(req.params.id) }, data: req.body }) }); } catch(e) { next(e); }
});
export default router;
