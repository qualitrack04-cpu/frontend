import { useState, useEffect, useCallback, useRef } from 'react';
import { getSpcUnits, type SpcUnit } from '../api/spc_units_api';
import type { PaginationQuery } from '../../../shared/api/pagination';

export function useSpcUnits(
  isActive?: boolean,
  pagination?: PaginationQuery,
  onPageClamp?: (lastPage: number) => void,
) {
  const pageNumber = pagination?.pageNumber;
  const pageSize = pagination?.pageSize;
  const [units, setUnits] = useState<SpcUnit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const fetchUnits = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError(null);
    try {
      const pageParams =
        pageNumber !== undefined || pageSize !== undefined ? { pageNumber, pageSize } : undefined;
      const res = await getSpcUnits(isActive, pageParams);
      if (seq !== requestSeqRef.current) return;
      if (pageNumber !== undefined && pageSize !== undefined && onPageClamp) {
        const maxPage = Math.max(1, Math.ceil(res.total / pageSize));
        if (pageNumber > maxPage) {
          onPageClamp(maxPage);
          return;
        }
      }
      setUnits(res.data);
      setTotal(res.total);
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || err.message || 'Failed to load SPC units');
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [isActive, pageNumber, pageSize, onPageClamp]);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  return {
    units,
    setUnits,
    total,
    loading,
    error,
    refetch: fetchUnits,
  };
}
