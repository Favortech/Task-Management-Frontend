import { ValidationError, type FieldError } from './errors';

export const TASK_STATUSES = ['pending', 'in_progress', 'completed'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_TITLE_MAX_LENGTH = 255;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewTaskDetails {
  title: string;
  description?: string;
  status?: TaskStatus;
}

export interface TaskListQuery {
  status?: TaskStatus;
  search?: string;
  page: number;
  pageSize: number;
}

export interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export type StatusCounts = Record<TaskStatus, number>;

export interface TaskPage {
  tasks: Task[];
  pagination: Pagination;
  statusCounts: StatusCounts;
}

export function createNewTask(details: NewTaskDetails): NewTaskDetails {
  const title = details.title.trim();
  const description = (details.description ?? '').trim();
  const problems: FieldError[] = [];

  if (!title) {
    problems.push({ field: 'title', message: 'Please give the task a title.' });
  } else if (title.length > TASK_TITLE_MAX_LENGTH) {
    problems.push({ field: 'title', message: `Title must be ${TASK_TITLE_MAX_LENGTH} characters or fewer.` });
  }

  if (description.length > TASK_DESCRIPTION_MAX_LENGTH) {
    problems.push({
      field: 'description',
      message: `Description must be ${TASK_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
    });
  }

  if (problems.length > 0) {
    throw new ValidationError(problems);
  }

  return {
    title,
    description: description || undefined,
    status: details.status,
  };
}
