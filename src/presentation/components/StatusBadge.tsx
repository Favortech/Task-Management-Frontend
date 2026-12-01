import type { TaskStatus } from '../../domain/task';
import { STATUS_LABELS } from '../status-labels';

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`badge badge--${status}`}>{STATUS_LABELS[status]}</span>;
}
