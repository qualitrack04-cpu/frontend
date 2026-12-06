import { useState, useEffect, useEffectEvent } from 'react';

const EMPTY_DEPS: readonly unknown[] = [];

function sameDeps(
  previous: readonly unknown[],
  next: readonly unknown[],
): boolean {
  return previous.length === next.length &&
    previous.every((value, index) => Object.is(value, next[index]));
}

export function useFetch<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
) {
  return useAbortableFetch(() => fetcher(), deps);
}

export function useAbortableFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[] = EMPTY_DEPS,
) {
  const [request, setRequest] = useState(() => ({
    deps: [...deps],
  }));

  const [result, setResult] = useState<{
    request: typeof request;
    data: T | null;
    error: string | null;
  } | null>(null);

  if (!sameDeps(request.deps, deps)) {
    setRequest({ deps: [...deps] });
  }

  const execute = useEffectEvent(
    (signal: AbortSignal) => fetcher(signal),
  );

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        controller.signal.throwIfAborted();
        return execute(controller.signal);
      })
      .then((data) => {
        if (!active) return;
        setResult({ request, data, error: null });
      })
      .catch((err: any) => {
        if (!active) return;

        const error =
          err.response?.status === 404
            ? 'Data is not available yet.'
            : err.response?.data?.message ?? 'Failed to load data.';

        setResult((previous) => ({
          request,
          data: previous?.data ?? null,
          error,
        }));
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [request]);

  const loading = result?.request !== request;

  return {
    data: result?.data ?? null,
    loading,
    error: loading ? null : result?.error ?? null,
  };
}
