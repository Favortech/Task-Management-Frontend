import type { TaskListQuery, TaskPage } from '../../domain/task';
import type { TaskGateway } from '../ports/task-gateway';

export class ListTasksUseCase {
  private readonly gateway: TaskGateway;

  constructor(gateway: TaskGateway) {
    this.gateway = gateway;
  }

  execute(query: TaskListQuery, signal?: AbortSignal): Promise<TaskPage> {
    return this.gateway.list(query, signal);
  }
}
