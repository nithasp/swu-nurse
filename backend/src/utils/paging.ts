import { Page, Paging } from '../types/pagination.types';

export const MAX_PAGE_SIZE = 500;

// `max=-1` means "everything", which the frontend uses for dropdown sources and sub-lists.
export function parsePaging(query: Record<string, unknown>): Paging {
  const offset = Math.max(0, Math.trunc(Number(query.offset ?? 0)) || 0);
  const rawMax = Number(query.max ?? 10);
  const max =
    !Number.isFinite(rawMax) || rawMax < 0 ? null : Math.min(Math.trunc(rawMax) || 10, MAX_PAGE_SIZE);
  return { offset, max };
}

export function limitClause(params: unknown[], paging: Paging): string {
  const parts: string[] = [];
  if (paging.max !== null) parts.push(`LIMIT $${params.push(paging.max)}`);
  if (paging.offset > 0) parts.push(`OFFSET $${params.push(paging.offset)}`);
  return parts.length ? ` ${parts.join(' ')}` : '';
}

export async function pageOf<T>(list: () => Promise<T[]>, count: () => Promise<number>): Promise<Page<T>> {
  const [items, total] = await Promise.all([list(), count()]);
  return { items, total };
}

export function slicePage<T>(items: T[], paging: Paging): Page<T> {
  const start = paging.offset;
  const end = paging.max === null ? undefined : start + paging.max;
  return { items: items.slice(start, end), total: items.length };
}
