import { useCallback } from 'react';
import { getUsers } from '../api/users_api';
import type { GetUsersResponse } from '../api/users_api';
import type { PaginationQuery } from '../../../shared/api/pagination';
import { useAsyncResource } from '../../../shared/hooks/use_async_resource';

function formatError(err: unknown): string {
  const error = err as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return error?.response?.data?.message
    || error?.message
    || 'Failed to fetch users';
}

export function useUsers(
  search?: string,
  role?: string,
  status?: string,
  pagination?: PaginationQuery,
) {
  const pageNumber = pagination?.pageNumber;
  const pageSize = pagination?.pageSize;

  const fetcher = useCallback(() => {
    const pageParams =
      pageNumber !== undefined || pageSize !== undefined
        ? { pageNumber, pageSize }
        : undefined;

    return getUsers(search, role, status, pageParams);
  }, [search, role, status, pageNumber, pageSize]);

  return useAsyncResource<GetUsersResponse | null>(
    fetcher,
    null,
    formatError,
  );
}
