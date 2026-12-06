import { useCallback, useEffect, useRef, useState } from 'react';

type Fetcher<T> = () => Promise<T>;

export function useAsyncResource<T>(
  fetcher: Fetcher<T>,
  initialData: T,
  formatError: (error: unknown) => string,
) {
  const [data, setData] = useState<T>(() => initialData);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(true);
  const [settledFetcher, setSettledFetcher] =
    useState<Fetcher<T> | null>(null);

  const requestRef = useRef(0);

  const execute = useCallback(() => {
    const request = ++requestRef.current;

    // Normalize synchronous exceptions and asynchronous
    // failures into the same request completion lifecycle.
    return Promise.resolve()
      .then(fetcher)
      .then((result) => {
        if (request !== requestRef.current) return;

        setData(() => result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (request !== requestRef.current) return;

        setError(formatError(err));
      })
      .finally(() => {
        if (request !== requestRef.current) return;

        setSettledFetcher(() => fetcher);
        setPending(false);
      });
  }, [fetcher, formatError]);

  useEffect(() => {
    void execute();

    return () => {
      requestRef.current += 1;
    };
  }, [execute]);

  const refetch = useCallback(async () => {
    setPending(true);
    setError(null);
    await execute();
  }, [execute]);

  const loading = pending || settledFetcher !== fetcher;

  return {
    data,
    setData,
    loading,
    error: loading ? null : error,
    refetch,
  };
}
