import type { Task, TaskStatus } from '../../domain/task';
import type { TaskGateway } from '../ports/task-gateway';

export class UpdateTaskStatusUseCase {
  private readonly gateway: TaskGateway;

  constructor(gateway: TaskGateway) {
    this.gateway = gateway;
  }

  async execute(task: Task, status: TaskStatus): Promise<Task> {
    if (task.status === status) {
      return task;
    }
    return this.gateway.updateStatus(task.id, status);
  }
}
