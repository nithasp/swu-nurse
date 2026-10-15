export const clip = (value: string | null | undefined, max: number): string | null =>
  value ? value.slice(0, max) : null;

export const fullName = (...parts: (string | null | undefined)[]): string =>
  parts
    .map((part) => (part ?? '').trim())
    .filter(Boolean)
    .join(' ');

export const escapeLike = (value: string): string => value.replace(/[\\%_]/g, (c) => `\\${c}`);

export const likePattern = (keyword: string): string => `%${escapeLike(keyword.trim())}%`;

export const formatMoney = (value: number | null | undefined): string =>
  value === null || value === undefined
    ? '-'
    : new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);

export const round2 = (value: number): number => Math.round(value * 100) / 100;
