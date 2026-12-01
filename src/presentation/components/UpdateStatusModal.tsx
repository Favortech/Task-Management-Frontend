import { useState, type FormEvent } from 'react';
import { TASK_STATUSES, type Task, type TaskStatus } from '../../domain/task';
import { useTaskUseCases } from '../context/task-use-cases-context';
import { STATUS_LABELS } from '../status-labels';
import { getErrorMessage } from '../utils/errors';
import { formatDateTime } from '../utils/format';
import { Alert } from './Alert';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

interface UpdateStatusModalProps {
  task: Task | null;
  onClose: () => void;
  onUpdated: (task: Task) => void;
}

export function UpdateStatusModal({ task, onClose, onUpdated }: UpdateStatusModalProps) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Modal open={task !== null} title="Update status" onClose={onClose} preventClose={isSaving}>
      {task && (
        <UpdateStatusForm
          key={task.id}
          task={task}
          onCancel={onClose}
          onUpdated={onUpdated}
          onSavingChange={setIsSaving}
        />
      )}
    </Modal>
  );
}

interface UpdateStatusFormProps {
  task: Task;
  onCancel: () => void;
  onUpdated: (task: Task) => void;
  onSavingChange: (isSaving: boolean) => void;
}

function UpdateStatusForm({ task, onCancel, onUpdated, onSavingChange }: UpdateStatusFormProps) {
  const { updateTaskStatus } = useTaskUseCases();
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unchanged = status === task.status;

  function setSaving(value: boolean) {
    setIsSaving(value);
    onSavingChange(value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (unchanged) return;

    setSaving(true);
    setError(null);

    try {
      const updated = await updateTaskStatus.execute(task, status);
      setSaving(false);
      onUpdated(updated);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-summary">
        <p className="task-summary__title">{task.title}</p>
        {task.description && <p className="task-summary__description">{task.description}</p>}
        <p className="task-summary__meta">
          Currently <StatusBadge status={task.status} /> · Created {formatDateTime(task.createdAt)}
        </p>
      </div>

      <div className="field">
        <label htmlFor="update-status">New status</label>
        <select
          id="update-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
          disabled={isSaving}
          data-autofocus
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
        <button type="button" className="button" onClick={onCancel} disabled={isSaving}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSaving || unchanged}>
          {isSaving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
