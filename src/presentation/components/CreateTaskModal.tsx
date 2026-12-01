import { useState } from 'react';
import type { NewTaskDetails, Task } from '../../domain/task';
import { useTaskUseCases } from '../context/task-use-cases-context';
import { Modal } from './Modal';
import { TaskForm } from './TaskForm';

interface CreateTaskModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (task: Task) => void;
}

export function CreateTaskModal({ open, onClose, onCreated }: CreateTaskModalProps) {
  const { createTask } = useTaskUseCases();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(details: NewTaskDetails) {
    const task = await createTask.execute(details);
    setIsSubmitting(false);
    onCreated(task);
  }

  return (
    <Modal open={open} title="New task" onClose={onClose} preventClose={isSubmitting}>
      {open && <TaskForm onSubmit={handleSubmit} onCancel={onClose} onSubmittingChange={setIsSubmitting} />}
    </Modal>
  );
}
