export class ServiceError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ServiceError';
    this.status = status;
  }
}
