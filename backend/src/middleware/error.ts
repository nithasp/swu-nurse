import { NextFunction, Request, Response } from 'express';
import { PostgresError } from '../types/database.types';
import { ErrorCode, HandledError } from '../types/error.types';
import { AppError } from '../utils/errors';
import { sendError } from '../utils/response';

function fromPostgres(err: PostgresError): HandledError | null {
  switch (err.code) {
    case '23505':
      return {
        statusCode: 409,
        code: 'conflict',
        message: err.constraint?.startsWith('users_username')
          ? 'ชื่อผู้ใช้งานนี้มีอยู่ในระบบแล้ว'
          : 'ข้อมูลนี้มีอยู่ในระบบแล้ว',
      };
    case '23503':
      if (err.detail?.includes('is still referenced')) {
        return { statusCode: 409, code: 'conflict', message: 'ข้อมูลนี้ถูกใช้งานอยู่ ไม่สามารถลบได้' };
      }
      return { statusCode: 400, code: 'invalid_request', message: 'อ้างอิงข้อมูลที่ไม่มีอยู่ในระบบ' };
    case '23514':
      return { statusCode: 400, code: 'invalid_request', message: 'ค่าที่ส่งมาไม่ถูกต้อง' };
    case '22001':
      return { statusCode: 400, code: 'invalid_request', message: 'ข้อมูลยาวเกินกำหนด' };
    case '22003':
      return { statusCode: 400, code: 'invalid_request', message: 'ตัวเลขอยู่นอกช่วงที่กำหนด' };
    case '22P02':
    case '22007':
    case '22008':
      return { statusCode: 400, code: 'invalid_request', message: 'รูปแบบข้อมูลไม่ถูกต้อง' };
    case '40001':
    case '40P01':
      return { statusCode: 409, code: 'conflict', message: 'เกิดการชนกันของข้อมูล กรุณาลองใหม่อีกครั้ง' };
    default:
      return null;
  }
}

export const notFoundMiddleware = (req: Request, res: Response): void => {
  sendError(res, 404, `ไม่พบเส้นทาง ${req.method} ${req.path}`, 'not_found');
};

export const errorMiddleware = (err: Error, req: Request, res: Response, _next: NextFunction): void => {
  const known = err as AppError & { status?: number; type?: string; code?: unknown };
  const db = fromPostgres(err as PostgresError);
  const statusCode = db?.statusCode ?? (err instanceof AppError ? err.statusCode : known.status) ?? 500;

  if ((known.code as unknown) === 'LIMIT_FILE_SIZE') {
    sendError(res, 413, 'ไฟล์มีขนาดใหญ่เกินกำหนด', 'invalid_request');
    return;
  }

  if (statusCode >= 500) {
    req.log?.error({ err }, 'request failed');
    sendError(res, statusCode, 'เกิดข้อผิดพลาดภายในระบบ', 'internal_error');
    return;
  }

  if (db) {
    sendError(res, db.statusCode, db.message, db.code);
    return;
  }

  const bodyParserMessage =
    known.type === 'entity.parse.failed'
      ? 'รูปแบบ JSON ไม่ถูกต้อง'
      : known.type === 'entity.too.large'
        ? 'ข้อมูลที่ส่งมามีขนาดใหญ่เกินกำหนด'
        : null;

  const code: ErrorCode = bodyParserMessage
    ? 'invalid_request'
    : err instanceof AppError
      ? err.code
      : 'bad_request';

  sendError(res, statusCode, bodyParserMessage ?? (err.message || 'คำขอไม่ถูกต้อง'), code);
};
