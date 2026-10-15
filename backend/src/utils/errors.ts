import { ErrorCode } from '../types/error.types';

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
    public code: ErrorCode = 'bad_request',
  ) {
    super(message);
  }
}

export const notFound = (what = 'ข้อมูล'): AppError => new AppError(`ไม่พบ${what}`, 404, 'not_found');
