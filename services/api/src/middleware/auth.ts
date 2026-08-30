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
    if (token) {
      try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
        req.user = { id: decoded.userId, role: decoded.role };
        return next();
      } catch {
        return res.status(401).json({
          error: 'UNAUTHORIZED',
          message: 'Invalid or expired token'
        } as ApiError);
      }
    }
  }

  // Narrow, explicit, opt-in dev escape hatch. Never enabled by default and
  // never available in production, regardless of env misconfiguration.
  if (env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true') {
    req.user = { id: 'admin-default', role: 'ADMIN' };
    return next();
  }

  return res.status(401).json({
    error: 'UNAUTHORIZED',
    message: 'Missing or malformed Authorization header'
  } as ApiError);
}

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'You do not have permission to perform this action'
      } as ApiError);
    }
    next();
  };
}
