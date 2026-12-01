import { ServiceError } from '../../application/errors';
import { ValidationError, type FieldError } from '../../domain/errors';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

const SERVER_UNREACHABLE = 'Could not reach the server. Please check that the API is running.';

function readErrorBody(body: unknown): { message?: string; details?: FieldError[] } {
  if (typeof body === 'object' && body !== null && 'error' in body) {
    const { error } = body as { error: { message?: unknown; details?: unknown } };
    return {
      message: typeof error.message === 'string' ? error.message : undefined,
      details: Array.isArray(error.details) ? (error.details as FieldError[]) : undefined,
    };
  }
  return {};
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ServiceError(SERVER_UNREACHABLE, 0);
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    // A 5xx without a JSON body means the dev proxy couldn't reach the API.
    if (body === null && response.status >= 500) {
      throw new ServiceError(SERVER_UNREACHABLE, response.status);
    }

    const { message, details } = readErrorBody(body);

    if (response.status === 400 && details && details.length > 0) {
      throw new ValidationError(details, message);
    }

    throw new ServiceError(message ?? `Request failed with status ${response.status}`, response.status);
  }

  return body as T;
}
