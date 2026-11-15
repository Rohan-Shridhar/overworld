/** Shape of every successful API response. */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorEnvelope {
  success: false;
  error: ApiErrorBody;
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  signal?: AbortSignal;
  /**
   * Status codes that should resolve as data instead of throwing. The health
   * endpoint answers 503 when the API is up but MongoDB is not, which is a real
   * state the UI renders rather than an error.
   */
  allowStatuses?: number[];
  method?: HttpMethod;
  body?: unknown;
}

/** Every failure the API client can produce, with a stable machine-readable code. */
export class ApiError extends Error {
  readonly status: number;

  readonly code: string;

  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static network(): ApiError {
    return new ApiError(
      0,
      'NETWORK_ERROR',
      'The API server could not be reached. Check that it is running on port 5000.',
    );
  }
}

/**
 * Single entry point for HTTP calls: same-origin fetch, JSON envelope unwrapping
 * and one error type. Swapping the transport later only touches this module.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { signal, allowStatuses = [], method = 'GET', body: payload } = options;

  let response: Response;

  try {
    response = await fetch(path, {
      method,
      signal,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(payload === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw ApiError.network();
  }

  const isJson = response.headers.get('content-type')?.includes('application/json') ?? false;
  const body: unknown = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok && !allowStatuses.includes(response.status)) {
    const errorBody = (body as ApiErrorEnvelope | null)?.error;

    throw new ApiError(
      response.status,
      errorBody?.code ?? 'HTTP_ERROR',
      errorBody?.message ?? `Request failed with status ${response.status}`,
      errorBody?.details,
    );
  }

  if (body === null || typeof body !== 'object' || !('data' in body)) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'The API returned a response without a data envelope',
    );
  }

  return (body as ApiEnvelope<T>).data;
}
