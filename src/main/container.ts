import type { TaskGateway } from '../application/ports/task-gateway';
import type { TaskUseCases } from '../application/task-use-cases';
import { CreateTaskUseCase } from '../application/use-cases/create-task';
import { ListTasksUseCase } from '../application/use-cases/list-tasks';
import { UpdateTaskStatusUseCase } from '../application/use-cases/update-task-status';
import { HttpTaskGateway } from '../infrastructure/http/http-task-gateway';

export function createTaskUseCases(gateway: TaskGateway = new HttpTaskGateway()): TaskUseCases {
  return {
    listTasks: new ListTasksUseCase(gateway),
    createTask: new CreateTaskUseCase(gateway),
    updateTaskStatus: new UpdateTaskStatusUseCase(gateway),
  };
}
