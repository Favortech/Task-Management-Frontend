import { useRef, useState, type FormEvent } from 'react';
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_STATUSES,
  TASK_TITLE_MAX_LENGTH,
  type NewTaskDetails,
  type TaskStatus,
} from '../../domain/task';
import { STATUS_LABELS } from '../status-labels';
import { getErrorMessage, hasFieldError } from '../utils/errors';
import { Alert } from './Alert';

interface TaskFormProps {
  onSubmit: (task: NewTaskDetails) => Promise<unknown>;
  onCancel: () => void;
  onSubmittingChange?: (isSubmitting: boolean) => void;
}

export function TaskForm({ onSubmit, onCancel, onSubmittingChange }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  function setSubmitting(value: boolean) {
    setIsSubmitting(value);
    onSubmittingChange?.(value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({ title, description, status });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
      if (hasFieldError(err, 'title')) {
        titleRef.current?.focus();
      }
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="task-title">
          Title <span aria-hidden="true">*</span>
        </label>
        <input
          ref={titleRef}
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={TASK_TITLE_MAX_LENGTH}
          placeholder="e.g. Prepare sprint demo"
          required
          aria-required="true"
          disabled={isSubmitting}
          data-autofocus
        />
      </div>

      <div className="field">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={TASK_DESCRIPTION_MAX_LENGTH}
          rows={4}
          placeholder="Optional details"
          disabled={isSubmitting}
        />
      </div>

      <div className="field">
        <label htmlFor="task-status">Status</label>
        <select
          id="task-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
          disabled={isSubmitting}
        >
          {TASK_STATUSES.map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert>{error}</Alert>}

      <div className="modal__actions">
        <button type="button" className="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
