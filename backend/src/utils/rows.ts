import { Row } from '../types/database.types';

export function requireRow<T>(rows: T[], statement = 'statement'): T {
  const row = rows[0];
  if (!row) throw new Error(`[db] the ${statement} returned no row`);
  return row;
}

export const toCamel = (key: string): string =>
  key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());

export const toSnake = (key: string): string => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

export function camelRow<T = Row>(row: Row): T {
  const out: Row = {};
  for (const [key, value] of Object.entries(row)) out[toCamel(key)] = value;
  return out as T;
}

export const camelRows = <T = Row>(rows: Row[]): T[] => rows.map((row) => camelRow<T>(row));

export const numberOr = (value: unknown, fallback = 0): number => {
  const n = typeof value === 'string' ? Number(value) : (value as number);
  return Number.isFinite(n) ? n : fallback;
};

export const idOrNull = (value: unknown): number | null => {
  const n = numberOr(value, 0);
  return n > 0 ? Math.trunc(n) : null;
};

export const textOrNull = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text === '' ? null : text;
};

export const csvIds = (value: unknown): number[] => {
  if (Array.isArray(value)) return value.map((v) => numberOr(v, 0)).filter((v) => v > 0);
  if (typeof value !== 'string' || !value.trim()) return [];
  return value
    .split(',')
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isFinite(v) && v > 0);
};

export const csvValues = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value !== 'string' || !value.trim()) return [];
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};
