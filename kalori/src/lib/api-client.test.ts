import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from './api-client';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key: string) => (key.toLowerCase() === 'content-type' ? 'application/json' : null),
    },
    json: async () => body,
  } as unknown as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiRequest', () => {
  it('unwraps the data envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ success: true, data: { value: 42 } })),
    );

    await expect(apiRequest<{ value: number }>('/api/thing')).resolves.toEqual({ value: 42 });
  });

  it('treats an allowed 503 response as data rather than an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ success: false, data: { status: 'degraded' } }, 503),
      ),
    );

    await expect(
      apiRequest<{ status: string }>('/api/health', { allowStatuses: [503] }),
    ).resolves.toEqual({ status: 'degraded' });
  });

  it('throws an ApiError carrying the server error code', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse(
          {
            success: false,
            error: { code: 'VALIDATION_ERROR', message: 'Request payload failed validation' },
          },
          400,
        ),
      ),
    );

    await expect(apiRequest('/api/health')).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });

  it('throws NETWORK_ERROR when the request cannot be made', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiRequest('/api/health')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('rethrows an abort untouched', async () => {
    const abort = new DOMException('aborted', 'AbortError');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abort));

    await expect(apiRequest('/api/health')).rejects.toBe(abort);
  });
});
