import type { Task } from '../../domain/task';
import { formatDateTime } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface TaskTableProps {
  tasks: Task[];
  onUpdateStatus: (task: Task) => void;
  isRefreshing?: boolean;
}

export function TaskTable({ tasks, onUpdateStatus, isRefreshing = false }: TaskTableProps) {
  return (
    <div className="table-wrapper" aria-busy={isRefreshing}>
      <table className="task-table">
        <thead>
          <tr>
            <th scope="col">Task</th>
            <th scope="col">Status</th>
            <th scope="col">Created</th>
            <th scope="col">Last updated</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td>
                <div className="task-table__title">{task.title}</div>
                {task.description && <div className="task-table__description">{task.description}</div>}
              </td>
              <td>
                <StatusBadge status={task.status} />
              </td>
              <td className="task-table__date">
                <time dateTime={task.createdAt.toISOString()}>{formatDateTime(task.createdAt)}</time>
              </td>
              <td className="task-table__date">
                <time dateTime={task.updatedAt.toISOString()}>{formatDateTime(task.updatedAt)}</time>
              </td>
              <td className="task-table__actions">
                <button
                  type="button"
                  className="button button--small"
                  onClick={() => onUpdateStatus(task)}
                  aria-label={`Update status of ${task.title}`}
                >
                  Update status
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
