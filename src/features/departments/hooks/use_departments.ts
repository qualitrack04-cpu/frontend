import { useAsyncResource } from '../../../shared/hooks/use_async_resource';
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  getDepartments,
  getDepartmentsPage,
  type DepartmentItem,
} from '../api/departments_api';
import type { PaginationQuery } from '../../../shared/api/pagination';

function formatDepartmentError(err: unknown): string {
  const error = err as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return error?.response?.data?.message
    || error?.message
    || 'Failed to load departments';
}

export function useDepartments() {
  const resource = useAsyncResource<DepartmentItem[]>(
    getDepartments,
    [],
    formatDepartmentError,
  );

  return {
    departments: resource.data,
    setDepartments: resource.setData,
    loading: resource.loading,
    error: resource.error,
    refetch: resource.refetch,
  };
}

export function useDepartmentsPage(
  pagination?: PaginationQuery,
  onPageClamp?: (lastPage: number) => void,
) {
  const pageNumber = pagination?.pageNumber;
  const pageSize = pagination?.pageSize;
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pending, setPending] = useState(true);
  const requestIdentity = useMemo(
    () => ({ pageNumber, pageSize, onPageClamp }),
    [pageNumber, pageSize, onPageClamp],
  );
  const [settledRequest, setSettledRequest] =
    useState<typeof requestIdentity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const execute = useCallback(() => {
    const seq = ++requestSeqRef.current;
    const pageParams =
        pageNumber !== undefined || pageSize !== undefined ? { pageNumber, pageSize } : undefined;
    return Promise.resolve()
      .then(() => getDepartmentsPage(pageParams))
      .then((res) => {
      if (seq !== requestSeqRef.current) return;
      setError(null);
      if (pageNumber !== undefined && pageSize !== undefined && onPageClamp) {
        const maxPage = Math.max(1, Math.ceil(res.totalCount / pageSize));
        if (pageNumber > maxPage) {
          onPageClamp(maxPage);
          return;
        }
      }
      setDepartments(res.items);
      setTotal(res.totalCount);
      })
      .catch((err: any) => {
      if (seq !== requestSeqRef.current) return;
      setError(err?.response?.data?.message || err?.message || 'Failed to load departments');
      })
      .finally(() => {
      if (seq === requestSeqRef.current) {
        setSettledRequest(requestIdentity);
        setPending(false);
      }
      });
  }, [pageNumber, pageSize, onPageClamp, requestIdentity]);

  useEffect(() => {
    void execute();

    return () => {
      requestSeqRef.current += 1;
    };
  }, [execute]);

  const fetchDepartments = useCallback(async () => {
    setPending(true);
    setError(null);
    await execute();
  }, [execute]);

  const loading = pending || settledRequest !== requestIdentity;

  return {
    departments,
    setDepartments,
    total,
    loading,
    error: loading ? null : error,
    refetch: fetchDepartments,
  };
}
