import { useCallback, useEffect, useRef, useState } from "react";
import { apiErrorMessage } from "./axios";

/** Loads data for a page; `reload` re-runs it, and stale responses are ignored. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);

  const run = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    setError(null);
    try {
      const result = await load();
      if (id === seq.current) setData(result);
    } catch (err) {
      if (id === seq.current) setError(apiErrorMessage(err, "Something went wrong"));
    } finally {
      if (id === seq.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void run();
  }, [run]);

  return { data, error, loading, reload: run, setData };
}
