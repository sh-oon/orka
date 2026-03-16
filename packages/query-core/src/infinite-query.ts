import type { KyInstance } from 'ky';
import type { CursorPaginatedResponse } from './types';

export interface InfiniteQueryOptions<_T> {
  apiClient: KyInstance;
  endpoint: string;
  searchParams?: Record<string, string>;
}

export function createInfiniteQueryFn<T>(options: InfiniteQueryOptions<T>) {
  return async ({ pageParam }: { pageParam: string | null }) => {
    const searchParams: Record<string, string> = { ...options.searchParams };
    if (pageParam) searchParams.cursor = pageParam;
    return options.apiClient
      .get(options.endpoint, { searchParams })
      .json<CursorPaginatedResponse<T>>();
  };
}
