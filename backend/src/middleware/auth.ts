import { NextFunction, Request, Response } from 'express';
import { config } from '../config';
import { accountService, tokenService } from '../services';
import { NamedError } from '../types/error.types';
import { bearerToken } from '../utils/request';
import { sendError } from '../utils/response';

export const verifyAuthToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const token = bearerToken(req.headers.authorization);
  if (!token) {
    sendError(res, 401, 'กรุณาเข้าสู่ระบบ', 'no_token');
    return;
  }

  try {
    const user = await tokenService.authenticate(token);
    if (!user) {
      sendError(res, 401, 'หมดอายุการใช้งาน กรุณาเข้าสู่ระบบใหม่', 'token_invalid');
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    const name = (err as NamedError).name;
    if (name === 'TokenExpiredError') {
      sendError(res, 401, 'หมดอายุการใช้งาน กรุณาเข้าสู่ระบบใหม่', 'token_expired');
    } else if (name === 'JsonWebTokenError' || name === 'NotBeforeError') {
      sendError(res, 401, 'หมดอายุการใช้งาน กรุณาเข้าสู่ระบบใหม่', 'token_invalid');
    } else {
      next(err);
    }
  }
};

// Permissions are read from the database on every request, so a role change takes effect at once.
export const requirePermission =
  (...codes: string[]) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        sendError(res, 401, 'กรุณาเข้าสู่ระบบ', 'no_token');
        return;
      }
      const granted = req.permissionCodes ?? (await accountService.permissionCodes(req.user.userId));
      req.permissionCodes = granted;
      if (codes.length && !codes.some((code) => granted.has(code))) {
        sendError(res, 403, 'ไม่มีสิทธิ์เข้าถึงเมนูนี้', 'forbidden');
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  };

export const rejectDemoWrites = (req: Request, res: Response, next: NextFunction): void => {
  if (config.demo.readOnly && req.user?.isDemo && req.method !== 'GET' && req.method !== 'HEAD') {
    sendError(res, 403, 'บัญชีสาธิตไม่สามารถแก้ไขข้อมูลได้', 'read_only');
    return;
  }
  next();
};
