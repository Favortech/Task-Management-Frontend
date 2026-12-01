import { ServiceError } from '../../application/errors';
import { ValidationError } from '../../domain/errors';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ValidationError) {
    return error.details.map((detail) => detail.message).join(' ');
  }

  if (error instanceof ServiceError || error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

export function hasFieldError(error: unknown, field: string): boolean {
  return error instanceof ValidationError && error.details.some((detail) => detail.field === field);
}
