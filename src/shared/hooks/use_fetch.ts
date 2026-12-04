import { useState, useEffect } from 'react';

export function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  return useAbortableFetch(() => fetcher(), deps);
}

export function useAbortableFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(() => {
        controller.signal.throwIfAborted();
        return fetcher(controller.signal);
      })
      .then((result) => active && setData(result))
      .catch((err: any) => {
        if (!active) return;
        setError(
          err.response?.status === 404
            ? 'Data is not available yet.'
            : err.response?.data?.message ?? 'Failed to load data.'
        );
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}