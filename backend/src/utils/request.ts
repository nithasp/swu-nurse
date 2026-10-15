import { Request } from 'express';
import { AuthUser, SessionSource } from '../types/auth.types';
import { AppError } from './errors';

export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new AppError('กรุณาเข้าสู่ระบบ', 401, 'no_token');
  return req.user;
}

export function currentUserId(req: Request): number {
  return currentUser(req).userId;
}

export function requestSource(req: Request): SessionSource {
  return {
    ipAddress: req.ip ?? null,
    userAgent: req.get('user-agent') ?? null,
  };
}

export function bearerToken(authorization: string | undefined): string | null {
  if (!authorization) return null;
  const [scheme, token] = authorization.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token;
}
