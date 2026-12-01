import { useState } from 'react';
import { Alert } from '../components/Alert';
import { CreateTaskModal } from '../components/CreateTaskModal';
import { Pagination } from '../components/Pagination';
import { StatusFilter, type StatusFilterValue } from '../components/StatusFilter';
import { TaskTable } from '../components/TaskTable';
import { UpdateStatusModal } from '../components/UpdateStatusModal';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useTaskList } from '../hooks/useTaskList';
import type { Task } from '../../domain/task';
import { STATUS_LABELS } from '../status-labels';

const DEFAULT_PAGE_SIZE = 10;

export function TasksPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all');
  const [searchText, setSearchText] = useState('');
  const search = useDebouncedValue(searchText.trim(), 300);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [taskToUpdate, setTaskToUpdate] = useState<Task | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data, isLoading, isRefreshing, error, reload } = useTaskList({
    page,
    pageSize,
    status: statusFilter === 'all' ? undefined : statusFilter,
    search: search || undefined,
  });

  const totalPages = data?.pagination.totalPages ?? 0;
  // The current page can disappear after an update, e.g. when its last task changes status.
  if (!isRefreshing && totalPages > 0 && page > totalPages) {
    setPage(totalPages);
  }

  function handleStatusFilterChange(value: StatusFilterValue) {
    setStatusFilter(value);
    setPage(1);
  }

  function handleSearchChange(value: string) {
    setSearchText(value);
    setPage(1);
  }

  function handlePageSizeChange(size: number) {
    setPageSize(size);
    setPage(1);
  }

  function handleTaskCreated(task: Task) {
    setIsCreateOpen(false);
    setSuccessMessage(`"${task.title}" was created.`);
    setStatusFilter('all');
    setSearchText('');
    setPage(1);
    reload();
  }

  function handleStatusUpdated(task: Task) {
    setTaskToUpdate(null);
    setSuccessMessage(`"${task.title}" is now ${STATUS_LABELS[task.status]}.`);
    reload();
  }

  function renderTable() {
    if (isLoading) {
      return (
        <p className="placeholder" role="status">
          Loading tasks…
        </p>
      );
    }

    if (error && !data) {
      return <Alert onRetry={reload}>{error}</Alert>;
    }

    if (!data) return null;

    if (data.tasks.length === 0) {
      const filtered = statusFilter !== 'all' || search;
      return (
        <p className="placeholder">
          {filtered ? 'No tasks match these filters.' : 'No tasks yet. Click “New task” to add your first one.'}
        </p>
      );
    }

    return <TaskTable tasks={data.tasks} onUpdateStatus={setTaskToUpdate} isRefreshing={isRefreshing} />;
  }

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>Task Manager</h1>
          <p>Keep track of what needs doing and where it's at.</p>
        </div>
        <button type="button" className="button button--primary" onClick={() => setIsCreateOpen(true)}>
          + New task
        </button>
      </header>

      {successMessage && (
        <Alert variant="success" onDismiss={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      )}

      <main className="panel">
        <div className="toolbar">
          <StatusFilter value={statusFilter} counts={data?.statusCounts} onChange={handleStatusFilterChange} />

          <div className="toolbar__search">
            <label htmlFor="task-search" className="visually-hidden">
              Search tasks by title
            </label>
            <input
              id="task-search"
              type="search"
              placeholder="Search by title…"
              value={searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              maxLength={100}
            />
          </div>
        </div>

        {error && data && <Alert onRetry={reload}>{error}</Alert>}

        {renderTable()}

        {data && data.pagination.totalItems > 0 && (
          <Pagination
            pagination={data.pagination}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </main>

      <CreateTaskModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreated={handleTaskCreated} />
      <UpdateStatusModal task={taskToUpdate} onClose={() => setTaskToUpdate(null)} onUpdated={handleStatusUpdated} />
    </div>
  );
}
