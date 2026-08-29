
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { validate } from '../middleware/validate';
import { loginSchema } from '../schemas';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { phone, email } = req.body;
    const user = await prisma.user.findFirst({
      where: { OR: [{ phone: phone || undefined }, { email: email || undefined }] }
    });
    if (!user) return res.status(401).json({ error: 'UNAUTHORIZED' });
    
    const token = jwt.sign({ userId: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ data: { token, user: { id: user.id, name: user.name, role: user.role } } });
  } catch (e) { next(e); }
});

router.get('/session', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findFirst({
      include: { leader: true, volunteer: true }
    });
    if (!user) {
      return res.json({
        data: {
          user: { id: 'admin-default', name: 'Wari Control Commander', role: 'ADMIN', email: 'control@wariplus.gov.in' },
          leaderProfile: null,
          volunteerProfile: null
        }
      });
    }
    res.json({ data: { user, leaderProfile: user.leader, volunteerProfile: user.volunteer } });
  } catch(e) { next(e); }
});

export default router;
