import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
  const [pending, setPending] = useState(true);
  const requestIdentity = useMemo(
    () => ({ isActiveFilter, pageNumber, pageSize, onPageClamp }),
    [isActiveFilter, pageNumber, pageSize, onPageClamp],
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
      .then(() => getIsoStandards(isActiveFilter, pageParams))
      .then((res) => {
      if (seq !== requestSeqRef.current) return;
      setError(null);
      if (pageNumber !== undefined && pageSize !== undefined && onPageClamp) {
        const maxPage = Math.max(1, Math.ceil(res.total / pageSize));
        if (pageNumber > maxPage) {
          onPageClamp(maxPage);
          return;
        }
      }
      setData(res);
      })
      .catch((err: any) => {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || err.message || 'Failed to load ISO Standards');
      })
      .finally(() => {
      if (seq === requestSeqRef.current) {
        setSettledRequest(requestIdentity);
        setPending(false);
      }
      });
  }, [isActiveFilter, pageNumber, pageSize, onPageClamp, requestIdentity]);

  useEffect(() => {
    void execute();

    return () => {
      requestSeqRef.current += 1;
    };
  }, [execute]);

  const fetchStandards = useCallback(async () => {
    setPending(true);
    setError(null);
    await execute();
  }, [execute]);

  const loading = pending || settledRequest !== requestIdentity;

  return {
    data,
    setData,
    loading,
    error: loading ? null : error,
    refetch: fetchStandards,
  };
}
