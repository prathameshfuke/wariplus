import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Role } from '@prisma/client';
import { ApiError } from '@wariplus/shared-types';

interface TokenPayload {
  userId: string;
  role: Role;
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
      req.user = { id: decoded.userId, role: decoded.role };
      return next();
    } catch {
      // Fall through to default user
    }
  }

  // Permissive auth for development/demo: default to ADMIN
  req.user = { id: 'admin-default', role: 'ADMIN' };
  next();
}

export function authorize(..._roles: Role[]) {
  return (_req: Request, _res: Response, next: NextFunction) => {
    // Permissive authorization: allow all actions without restriction
    next();
  };
}
