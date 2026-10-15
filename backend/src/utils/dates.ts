export const BUDDHIST_OFFSET = 543;

export function toDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function toDateOnly(value: unknown): string | null {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = toDate(value);
  if (!date) return null;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type YearType = 'calendar' | 'education' | 'budget';

const asDate = (value: Date | string): Date => (value instanceof Date ? value : new Date(value));

export function calendarYearBE(value: Date | string): number {
  return asDate(value).getFullYear() + BUDDHIST_OFFSET;
}

// Education year runs 1 August to 31 July and is named after the year it starts in.
export function educationYearBE(value: Date | string): number {
  const date = asDate(value);
  const year = date.getFullYear();
  return (date.getMonth() + 1 >= 8 ? year : year - 1) + BUDDHIST_OFFSET;
}

// Budget year runs 1 October to 30 September and is named after the year it ends in.
export function budgetYearBE(value: Date | string): number {
  const date = asDate(value);
  const year = date.getFullYear();
  return (date.getMonth() + 1 >= 10 ? year + 1 : year) + BUDDHIST_OFFSET;
}

export function yearOf(value: Date | string, type: YearType): number {
  if (type === 'education') return educationYearBE(value);
  if (type === 'budget') return budgetYearBE(value);
  return calendarYearBE(value);
}

// SQL that yields the same Buddhist year as `yearOf` for a timestamp/date column.
export function sqlYearBE(column: string, type: YearType): string {
  switch (type) {
    case 'education':
      return `(EXTRACT(YEAR FROM (${column} - INTERVAL '7 months'))::int + ${BUDDHIST_OFFSET})`;
    case 'budget':
      return `(EXTRACT(YEAR FROM (${column} + INTERVAL '3 months'))::int + ${BUDDHIST_OFFSET})`;
    default:
      return `(EXTRACT(YEAR FROM ${column})::int + ${BUDDHIST_OFFSET})`;
  }
}

export function yearRange(lastYearBE: number, count: number): number[] {
  const years: number[] = [];
  for (let i = count - 1; i >= 0; i -= 1) years.push(lastYearBE - i);
  return years;
}

export function currentYearBE(type: YearType = 'calendar'): number {
  return yearOf(new Date(), type);
}

export interface Duration {
  years: number;
  months: number;
  days: number;
}

export function diffDuration(from: Date, to: Date = new Date()): Duration {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days) };
}

export function thaiDuration(from: Date | null, to: Date = new Date()): string {
  if (!from) return '-';
  const { years, months } = diffDuration(from, to);
  const parts: string[] = [];
  if (years) parts.push(`${years} ปี`);
  if (months) parts.push(`${months} เดือน`);
  return parts.length ? parts.join(' ') : 'น้อยกว่า 1 เดือน';
}

export function ageYears(birth: Date | null, at: Date = new Date()): number | null {
  return birth ? diffDuration(birth, at).years : null;
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export const daysBetween = (start: Date, end: Date): number =>
  Math.max(1, Math.round((startOfDay(end).getTime() - startOfDay(start).getTime()) / 86_400_000) + 1);

export const thaiDate = (value: Date | string | null): string => {
  const date = value ? asDate(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '-';
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${date.getFullYear() + BUDDHIST_OFFSET}`;
};
