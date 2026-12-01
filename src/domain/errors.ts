export interface FieldError {
  field: string;
  message: string;
}

export class ValidationError extends Error {
  readonly details: FieldError[];

  constructor(details: FieldError[], message = 'Validation failed') {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}
