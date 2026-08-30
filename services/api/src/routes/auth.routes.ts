
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { validate } from '../middleware/validate';
import { loginSchema, devLoginSchema } from '../schemas';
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

// Local-dev/demo convenience for testing the mobile app without real OTP/SMS
// delivery infra (that's a future task, not built here). Upserts a User plus
// a matching Leader/Volunteer profile keyed by phone, and returns a real
// signed JWT so downstream authenticate()/authorize() checks behave exactly
// as they would for a real login. Hard-disabled in production (404) so it is
// not discoverable or usable in a real deployment.
router.post('/dev-login', validate(devLoginSchema), async (req, res, next) => {
  if (env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'NOT_FOUND' });
  }
  try {
    const { phone, role } = req.body as { phone: string; role: 'LEADER' | 'VOLUNTEER' };

    const user = await prisma.user.upsert({
      where: { phone },
      update: {},
      create: {
        phone,
        name: `${role === 'LEADER' ? 'Leader' : 'Volunteer'} ${phone}`,
        role
      }
    });

    if (role === 'LEADER') {
      await prisma.leader.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id }
      });
    } else {
      await prisma.volunteer.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id }
      });
    }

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
