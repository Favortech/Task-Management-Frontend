import type { NewTaskDetails, Task, TaskListQuery, TaskPage, TaskStatus } from '../../domain/task';

export interface TaskGateway {
  list(query: TaskListQuery, signal?: AbortSignal): Promise<TaskPage>;
  create(task: NewTaskDetails): Promise<Task>;
  updateStatus(id: number, status: TaskStatus): Promise<Task>;
}
