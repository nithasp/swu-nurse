import { Request } from 'express';
import { toDate } from './dates';
import { csvIds, csvValues } from './rows';

export const queryText = (req: Request, key: string): string | undefined => {
  const value = req.query[key];
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  return text === '' ? undefined : text.slice(0, 200);
};

export const queryIds = (req: Request, key: string): number[] => csvIds(req.query[key]);

export const queryValues = (req: Request, key: string): string[] => csvValues(req.query[key]);

export const queryDate = (req: Request, key: string): Date | undefined =>
  toDate(queryText(req, key)) ?? undefined;

export const queryInt = (req: Request, key: string, fallback: number): number => {
  const n = Number(queryText(req, key));
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
};
