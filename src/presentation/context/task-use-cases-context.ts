import { createContext, useContext } from 'react';
import type { TaskUseCases } from '../../application/task-use-cases';

export const TaskUseCasesContext = createContext<TaskUseCases | null>(null);

export function useTaskUseCases(): TaskUseCases {
  const useCases = useContext(TaskUseCasesContext);
  if (!useCases) {
    throw new Error('useTaskUseCases() must be used inside <TaskUseCasesContext value={...}>');
  }
  return useCases;
}
