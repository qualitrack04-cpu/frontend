import { useState, useEffect, useCallback, useRef } from 'react';
import { getIsoStandards } from '../api/iso_standards_api';
import type { GetIsoStandardsResponse } from '../api/iso_standards_api';
import type { PaginationQuery } from '../../../shared/api/pagination';

export function useIsoStandards(
  isActiveFilter?: boolean,
  pagination?: PaginationQuery,
  onPageClamp?: (lastPage: number) => void,
) {
  const pageNumber = pagination?.pageNumber;
  const pageSize = pagination?.pageSize;
  const [data, setData] = useState<GetIsoStandardsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const fetchStandards = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError(null);
    try {
      const pageParams =
        pageNumber !== undefined || pageSize !== undefined ? { pageNumber, pageSize } : undefined;
      const res = await getIsoStandards(isActiveFilter, pageParams);
      if (seq !== requestSeqRef.current) return;
      if (pageNumber !== undefined && pageSize !== undefined && onPageClamp) {
        const maxPage = Math.max(1, Math.ceil(res.total / pageSize));
        if (pageNumber > maxPage) {
          onPageClamp(maxPage);
          return;
        }
      }
      setData(res);
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || err.message || 'Failed to load ISO Standards');
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [isActiveFilter, pageNumber, pageSize, onPageClamp]);

  useEffect(() => {
    fetchStandards();
  }, [fetchStandards]);

  return {
    data,
    setData,
    loading,
    error,
    refetch: fetchStandards,
  };
}
