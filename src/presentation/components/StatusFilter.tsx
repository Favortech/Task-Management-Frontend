import { TASK_STATUSES, type TaskStatus } from '../../domain/task';
import { STATUS_LABELS } from '../status-labels';

export type StatusFilterValue = TaskStatus | 'all';

const FILTER_OPTIONS: StatusFilterValue[] = ['all', ...TASK_STATUSES];

function labelFor(option: StatusFilterValue): string {
  return option === 'all' ? 'All' : STATUS_LABELS[option];
}

interface StatusFilterProps {
  value: StatusFilterValue;
  counts?: Record<TaskStatus, number>;
  onChange: (value: StatusFilterValue) => void;
}

export function StatusFilter({ value, counts, onChange }: StatusFilterProps) {
  const total = counts ? Object.values(counts).reduce((sum, n) => sum + n, 0) : undefined;

  return (
    <div className="status-filter" role="group" aria-label="Filter tasks by status">
      {FILTER_OPTIONS.map((option) => {
        const count = option === 'all' ? total : counts?.[option];

        return (
          <button
            key={option}
            type="button"
            className="status-filter__option"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {labelFor(option)}
            {count !== undefined && <span className="status-filter__count">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
