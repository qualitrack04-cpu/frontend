import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getDepartments,
  getDepartmentsPage,
  type DepartmentItem,
} from '../api/departments_api';
import type { PaginationQuery } from '../../../shared/api/pagination';

export function useDepartments() {
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  return {
    departments,
    setDepartments,
    loading,
    error,
    refetch: fetchDepartments,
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const fetchDepartments = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError(null);
    try {
      const pageParams =
        pageNumber !== undefined || pageSize !== undefined ? { pageNumber, pageSize } : undefined;
      const res = await getDepartmentsPage(pageParams);
      if (seq !== requestSeqRef.current) return;
      if (pageNumber !== undefined && pageSize !== undefined && onPageClamp) {
        const maxPage = Math.max(1, Math.ceil(res.totalCount / pageSize));
        if (pageNumber > maxPage) {
          onPageClamp(maxPage);
          return;
        }
      }
      setDepartments(res.items);
      setTotal(res.totalCount);
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(err?.response?.data?.message || err?.message || 'Failed to load departments');
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [pageNumber, pageSize, onPageClamp]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  return {
    departments,
    setDepartments,
    total,
    loading,
    error,
    refetch: fetchDepartments,
  };
}
