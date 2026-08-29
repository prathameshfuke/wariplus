import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index';
import { prisma } from '../config/prisma';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

describe('WariPlus API', () => {
  let adminToken: string;
  let adminId: string;

  beforeAll(async () => {
    // Make sure we have an admin user
    let user = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    if (!user) {
      user = await prisma.user.create({
        data: { name: 'Test Admin', role: 'ADMIN', email: 'admin@test.local' }
      });
    }
    adminId = user.id;
    adminToken = jwt.sign({ userId: user.id, role: user.role }, env.JWT_SECRET);
  });

  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/v1/zones returns zones with admin token', async () => {
    const res = await request(app)
      .get('/api/v1/zones')
      .set('Authorization', 'Bearer ' + adminToken);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /api/v1/auth/login fails with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'wrong@test.local', password: 'bad' });
    expect(res.status).toBe(401);
  });
});
