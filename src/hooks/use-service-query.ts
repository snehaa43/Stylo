"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { invalidateApiCache } from "@/lib/api/http-client";

export interface ServiceQueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

export interface ServiceQueryOptions<T> {
  initialData?: T | null;
}

export function useServiceQuery<T>(
  fetcher: () => Promise<T>,
  deps: readonly unknown[] = [],
  options?: ServiceQueryOptions<T>
): ServiceQueryState<T> {
  const hasInitialData = options?.initialData !== undefined && options.initialData !== null;
  const [data, setData] = useState<T | null>(options?.initialData ?? null);
  const [loading, setLoading] = useState(!hasInitialData);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const skippedInitialFetchRef = useRef(false);

  const run = useCallback(async (forceRefresh = false) => {
    const id = ++requestIdRef.current;
    if (forceRefresh) {
      invalidateApiCache();
    }
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      if (id === requestIdRef.current) {
        setData(result);
      }
    } catch (err) {
      if (id === requestIdRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading data."
        );
      }
    } finally {
      if (id === requestIdRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (hasInitialData && !skippedInitialFetchRef.current) {
      skippedInitialFetchRef.current = true;
      return;
    }

    let active = true;
    const id = ++requestIdRef.current;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetcher();
        if (active && id === requestIdRef.current) {
          setData(result);
        }
      } catch (err) {
        if (active && id === requestIdRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading data."
          );
        }
      } finally {
        if (active && id === requestIdRef.current) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const refetch = useCallback(() => run(true), [run]);

  return { data, loading, error, refetch, setData };
}
