import type { AxiosResponse } from 'axios';

export interface PaginationQuery {
  pageNumber?: number;
  pageSize?: number;
}

export interface PagedResponse<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

function getHeaderValue(headers: AxiosResponse['headers'] | undefined, name: string): unknown {
  if (!headers) return undefined;

  if (typeof (headers as { get?: (key: string) => unknown }).get === 'function') {
    const val = (headers as { get: (key: string) => unknown }).get(name);
    if (val !== undefined && val !== null) return val;
  }

  const lowerName = name.toLowerCase();
  const record = headers as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key.toLowerCase() === lowerName) {
      return record[key];
    }
  }

  return undefined;
}

function parseNonNegativeInt(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isInteger(raw) && raw >= 0 ? raw : null;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

export function extractListItems<T>(body: unknown): T[] {
  if (Array.isArray(body)) {
    return body as T[];
  }
  if (body && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
  }
  return [];
}

/**
 * Normalizes paginated backend responses using CORS-exposed headers
 * (`X-Total-Count`, `X-Total-Pages`, `X-Current-Page`, `X-Page-Size`)
 * with safe fallback to envelope `total` when present.
 */
export function parsePagedResponse<T>(
  res: AxiosResponse<unknown>,
  fallbackPage = 1,
  fallbackSize = 10,
): PagedResponse<T> {
  const items = extractListItems<T>(res.data);

  const headerTotal = parseNonNegativeInt(getHeaderValue(res.headers, 'x-total-count'));
  const headerPages = parseNonNegativeInt(getHeaderValue(res.headers, 'x-total-pages'));
  const headerCurrent = parseNonNegativeInt(getHeaderValue(res.headers, 'x-current-page'));
  const headerPageSize = parseNonNegativeInt(getHeaderValue(res.headers, 'x-page-size'));

  const bodyTotal =
    res.data && typeof res.data === 'object' && 'total' in (res.data as Record<string, unknown>)
      ? parseNonNegativeInt((res.data as Record<string, unknown>).total)
      : null;

  const totalCount = headerTotal ?? bodyTotal;
  if (totalCount === null) {
    throw new Error('Pagination metadata (X-Total-Count) missing from server response.');
  }

  const effectiveSize = headerPageSize && headerPageSize > 0 ? headerPageSize : Math.max(1, fallbackSize);
  const totalPages = headerPages ?? Math.ceil(totalCount / effectiveSize);
  const currentPage = headerCurrent && headerCurrent > 0 ? headerCurrent : Math.max(1, fallbackPage);

  return {
    items,
    totalCount,
    totalPages,
    currentPage,
    pageSize: effectiveSize,
  };
}

export const MAX_PAGE_SIZE = 100;

export interface GetAllPagesResult<T> {
  items: T[];
  totalCount: number;
}

export function buildPaginationParams(pagination?: PaginationQuery): Record<string, number> {
  const params: Record<string, number> = {};
  if (pagination?.pageNumber !== undefined) {
    params.pageNumber = pagination.pageNumber;
  }
  if (pagination?.pageSize !== undefined) {
    params.pageSize = pagination.pageSize;
  }
  return params;
}

/**
 * Fetches every page sequentially (`pageSize = 100` max per Backend constraint)
 * with ID-based deduplication across page boundaries, matching Mobile `getAllPages`.
 */
export async function getAllPages<T>(
  fetchPage: (pageNumber: number, pageSize: number) => Promise<PagedResponse<T>>,
  options: { pageSize?: number; maxPages?: number } = {},
): Promise<GetAllPagesResult<T>> {
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, options.pageSize ?? MAX_PAGE_SIZE));
  const maxPages = Math.max(1, options.maxPages ?? 200);

  const items: T[] = [];
  const seenIds = new Set<string | number>();
  let totalCount = 0;

  for (let page = 1; page <= maxPages; page++) {
    const result = await fetchPage(page, pageSize);
    totalCount = result.totalCount;

    for (const item of result.items) {
      const id =
        item && typeof item === 'object' && 'id' in (item as Record<string, unknown>)
          ? (item as Record<string, unknown>).id
          : undefined;
      if (typeof id === 'string' || typeof id === 'number') {
        if (seenIds.has(id)) continue;
        seenIds.add(id);
      }
      items.push(item);
    }

    if (result.currentPage >= result.totalPages || result.items.length === 0) {
      return { items, totalCount };
    }
  }

  throw new Error('Too many pages while loading list.');
}
