import { useCallback, useEffect, useState } from 'react';
import type { TaskListQuery, TaskPage } from '../../domain/task';
import { useTaskUseCases } from '../context/task-use-cases-context';
import { getErrorMessage } from '../utils/errors';

interface LoadResult {
  key: string;
  data: TaskPage | null;
  error: string | null;
}

export function useTaskList(query: TaskListQuery) {
  const { listTasks } = useTaskUseCases();
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);

  const { page, pageSize, status, search } = query;
  const requestKey = JSON.stringify([page, pageSize, status, search, reloadCount]);

  useEffect(() => {
    const controller = new AbortController();
    const key = JSON.stringify([page, pageSize, status, search, reloadCount]);

    listTasks
      .execute({ page, pageSize, status, search }, controller.signal)
      .then((data) => setResult({ key, data, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult((previous) => ({ key, data: previous?.data ?? null, error: getErrorMessage(err) }));
      });

    // Cancel the request if the query changes before it finishes.
    return () => controller.abort();
  }, [listTasks, page, pageSize, status, search, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const isCurrent = result?.key === requestKey;

  return {
    data: result?.data ?? null,
    isLoading: result === null,
    isRefreshing: result !== null && !isCurrent,
    error: isCurrent ? result.error : null,
    reload,
  };
}
