import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createTaskUseCases } from './main/container';
import { TaskUseCasesContext } from './presentation/context/task-use-cases-context';
import { TasksPage } from './presentation/pages/TasksPage';
import './presentation/styles/index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Could not find the #root element in index.html');
}

const taskUseCases = createTaskUseCases();

createRoot(rootElement).render(
  <StrictMode>
    <TaskUseCasesContext value={taskUseCases}>
      <TasksPage />
    </TaskUseCasesContext>
  </StrictMode>,
);
