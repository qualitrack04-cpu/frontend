import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
  const [pending, setPending] = useState(true);
  const requestIdentity = useMemo(
    () => ({ isActive, pageNumber, pageSize, onPageClamp }),
    [isActive, pageNumber, pageSize, onPageClamp],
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
      .then(() => getSpcUnits(isActive, pageParams))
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
      setUnits(res.data);
      setTotal(res.total);
      })
      .catch((err: any) => {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || err.message || 'Failed to load SPC units');
      })
      .finally(() => {
      if (seq === requestSeqRef.current) {
        setSettledRequest(requestIdentity);
        setPending(false);
      }
      });
  }, [isActive, pageNumber, pageSize, onPageClamp, requestIdentity]);

  useEffect(() => {
    void execute();

    return () => {
      requestSeqRef.current += 1;
    };
  }, [execute]);

  const fetchUnits = useCallback(async () => {
    setPending(true);
    setError(null);
    await execute();
  }, [execute]);

  const loading = pending || settledRequest !== requestIdentity;

  return {
    units,
    setUnits,
    total,
    loading,
    error: loading ? null : error,
    refetch: fetchUnits,
  };
}
