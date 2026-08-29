
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { dispatchCreateSchema, dispatchPatchSchema } from '../schemas';
import { io } from '../socket';
import { Events } from '@wariplus/event-contracts';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const dispatches = await prisma.dispatch.findMany({
      include: {
        resource: true,
        incident: true,
        zone: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ data: dispatches });
  } catch(e) { next(e); }
});

router.post('/', authorize('ADMIN'), validate(dispatchCreateSchema), async (req, res, next) => {
  try {
    const { resourceId } = req.body;
    
    // Prisma transaction to prevent double dispatch
    const dispatch = await prisma.$transaction(async (tx) => {
      const resData = await tx.resource.findUnique({ where: { id: resourceId } });
      if (!resData || resData.status !== 'AVAILABLE') {
        throw { status: 409, message: 'Resource not available' };
      }
      
      const d = await tx.dispatch.create({ data: { ...req.body, dispatchedBy: req.user!.id } });
      await tx.resource.update({ where: { id: resourceId }, data: { status: 'DISPATCHED' } });
      return { ...d, resourceType: resData.type };
    });
    
    io.to('admin').to(`zone:${dispatch.zoneId}`).to(`dispatch:${dispatch.id}`).emit(Events.DISPATCH_CREATED, {
      dispatchId: dispatch.id, incidentId: dispatch.incidentId, zoneId: dispatch.zoneId,
      resourceId: dispatch.resourceId, etaMinutes: dispatch.etaMinutes
    });
    
    res.status(201).json({ data: dispatch });
  } catch(e: any) { 
    if (e.status === 409) return res.status(409).json({ error: 'CONFLICT', message: e.message });
    next(e); 
  }
});

router.patch('/:id', authorize('ADMIN'), validate(dispatchPatchSchema), async (req, res, next) => {
  try {
    const { status } = req.body;
    const data: any = { status };
    if (status === 'EN_ROUTE') data.enRouteAt = new Date();
    if (status === 'ARRIVED') data.arrivedAt = new Date();
    if (status === 'COMPLETED' || status === 'CANCELLED') data.completedAt = new Date();
    
    const dispatch = await prisma.$transaction(async (tx) => {
      const d = await tx.dispatch.update({ where: { id: String(req.params.id) }, data });
      if (status === 'COMPLETED' || status === 'CANCELLED') {
        await tx.resource.update({ where: { id: d.resourceId }, data: { status: 'AVAILABLE' } });
      }
      return d;
    });
    
    io.to('admin').to(`zone:${dispatch.zoneId}`).to(`dispatch:${dispatch.id}`).emit(Events.DISPATCH_UPDATED, {
      dispatchId: dispatch.id, zoneId: dispatch.zoneId, resourceId: dispatch.resourceId, status: dispatch.status, updatedAt: dispatch.updatedAt.toISOString()
    });
    
    res.json({ data: dispatch });
  } catch(e) { next(e); }
});

export default router;
