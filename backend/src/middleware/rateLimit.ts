import { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { sendError } from '../utils/response';

const WINDOW_MS = 15 * 60 * 1000;

const limiter = (limit: number, message: string): RequestHandler =>
  rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => sendError(res, 429, message, 'rate_limited'),
  });

export const authLimiter = limiter(config.authRateLimit, 'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่');

export const apiLimiter = limiter(config.apiRateLimit, 'มีคำขอมากเกินไป กรุณารอสักครู่');
