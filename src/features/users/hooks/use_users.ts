import { useState, useEffect, useCallback, useRef } from 'react';
import { getUsers } from '../api/users_api';
import type { GetUsersResponse } from '../api/users_api';
import type { PaginationQuery } from '../../../shared/api/pagination';

export function useUsers(
  search?: string,
  role?: string,
  status?: string,
  pagination?: PaginationQuery,
) {
  const pageNumber = pagination?.pageNumber;
  const pageSize = pagination?.pageSize;
  const [data, setData] = useState<GetUsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const fetchUsers = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    try {
      setLoading(true);
      setError(null);
      const pageParams =
        pageNumber !== undefined || pageSize !== undefined ? { pageNumber, pageSize } : undefined;
      const result = await getUsers(search, role, status, pageParams);
      if (seq !== requestSeqRef.current) return;
      setData(result);
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || err.message || 'Failed to fetch users');
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [search, role, status, pageNumber, pageSize]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { data, setData, loading, error, refetch: fetchUsers };
}
