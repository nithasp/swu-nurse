import { Response } from 'express';
import { prefersEnglish, translateData, translateMessage } from '../i18n';
import { ErrorCode } from '../types/error.types';
import { Envelope } from '../types/response.types';

export const SUCCESS_CODE = 20000;

// The frontend keys every decision on this numeric `code`: 20000 means success and 40100 means
// "token no longer valid, go back to the login page".
const ERROR_CODES: Record<ErrorCode, number> = {
  bad_request: 40000,
  invalid_request: 40000,
  no_token: 40100,
  token_expired: 40100,
  token_invalid: 40100,
  invalid_credentials: 40101,
  forbidden: 40300,
  read_only: 40301,
  not_found: 40400,
  conflict: 40900,
  rate_limited: 42900,
  internal_error: 50000,
};

export function envelope<T>(responseObject: T, message = 'สำเร็จ'): Envelope<T> {
  return { code: SUCCESS_CODE, message, responseObject };
}

export function sendSuccess<T>(res: Response, responseObject: T, message = 'สำเร็จ', statusCode = 200): void {
  const body = prefersEnglish(res.req)
    ? envelope(translateData(responseObject), translateMessage(message))
    : envelope(responseObject, message);
  res.status(statusCode).json(body);
}

export function sendError(res: Response, statusCode: number, message: string, code: ErrorCode): void {
  const text = prefersEnglish(res.req) ? translateMessage(message) : message;
  res.status(statusCode).json({ code: ERROR_CODES[code], message: text, responseObject: null, error: code });
}

export const numericCode = (code: ErrorCode): number => ERROR_CODES[code];
