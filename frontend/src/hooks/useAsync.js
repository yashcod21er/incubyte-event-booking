import { useCallback, useEffect, useState } from "react";

/**
 * Loads data with `load(signal)` and tracks its progress. Pass a stable
 * function: a new one starts a new request and ignores the previous one.
 * Earlier data stays available while a newer request runs, and if it fails.
 */
export const useAsync = (load) => {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState({ data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    const settle = (result) => {
      if (!controller.signal.aborted) {
        setSettled((current) => ({
          data: current.data,
          error: null,
          ...result,
          load,
          attempt,
        }));
      }
    };

    load(controller.signal).then(
      (data) => settle({ data }),
      (error) => settle({ error })
    );

    return () => controller.abort();
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((current) => current + 1), []);

  const updateData = useCallback(
    (update) =>
      setSettled((current) => ({ ...current, data: update(current.data) })),
    []
  );

  const isLoading = settled.load !== load || settled.attempt !== attempt;

  return {
    data: settled.data,
    error: isLoading ? null : settled.error,
    isLoading,
    reload,
    updateData,
  };
};
