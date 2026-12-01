import type { TaskGateway } from '../../application/ports/task-gateway';
import type { NewTaskDetails, Pagination, StatusCounts, Task, TaskListQuery, TaskPage, TaskStatus } from '../../domain/task';
import { apiRequest } from './api-client';

interface TaskDto {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

interface TaskListDto {
  data: TaskDto[];
  pagination: Pagination;
  statusCounts: StatusCounts;
}

interface SingleTaskDto {
  data: TaskDto;
  message?: string;
}

function toTask(dto: TaskDto): Task {
  return {
    ...dto,
    createdAt: new Date(dto.createdAt),
    updatedAt: new Date(dto.updatedAt),
  };
}

export class HttpTaskGateway implements TaskGateway {
  async list(query: TaskListQuery, signal?: AbortSignal): Promise<TaskPage> {
    const params = new URLSearchParams({
      page: String(query.page),
      pageSize: String(query.pageSize),
    });
    if (query.status) params.set('status', query.status);
    if (query.search) params.set('search', query.search);

    const response = await apiRequest<TaskListDto>(`/api/tasks?${params.toString()}`, { signal });

    return {
      tasks: response.data.map(toTask),
      pagination: response.pagination,
      statusCounts: response.statusCounts,
    };
  }

  async create(task: NewTaskDetails): Promise<Task> {
    const response = await apiRequest<SingleTaskDto>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
    return toTask(response.data);
  }

  async updateStatus(id: number, status: TaskStatus): Promise<Task> {
    const response = await apiRequest<SingleTaskDto>(`/api/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return toTask(response.data);
  }
}
