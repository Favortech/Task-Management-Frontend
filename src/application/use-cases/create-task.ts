import { createNewTask, type NewTaskDetails, type Task } from '../../domain/task';
import type { TaskGateway } from '../ports/task-gateway';

export class CreateTaskUseCase {
  private readonly gateway: TaskGateway;

  constructor(gateway: TaskGateway) {
    this.gateway = gateway;
  }

  async execute(details: NewTaskDetails): Promise<Task> {
    const newTask = createNewTask(details);
    return this.gateway.create(newTask);
  }
}
