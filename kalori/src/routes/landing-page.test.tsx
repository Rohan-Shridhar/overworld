import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import type { HealthReport } from '@/types/health';
import { LandingPage } from './landing-page';

vi.mock('@/lib/socket', () => ({
  createSocketClient: () => ({
    id: undefined,
    on: vi.fn(),
    connect: vi.fn(),
    removeAllListeners: vi.fn(),
    disconnect: vi.fn(),
  }),
}));

const DEGRADED_REPORT: HealthReport = {
  status: 'degraded',
  app: {
    name: 'Geopolitical Sandbox',
    version: '0.1.0',
    environment: 'test',
    startedAt: '2026-11-10T17:00:00.000Z',
  },
  uptimeSeconds: 412,
  database: {
    status: 'disconnected',
    connected: false,
    latencyMs: null,
    scenarioCount: null,
    databaseName: null,
    lastError: 'MONGODB_URI is not configured',
  },
  realtime: { transport: 'socket.io', path: '/socket.io', connectedClients: 1 },
  checkedAt: '2026-11-10T17:10:00.000Z',
};

function jsonResponse(body: unknown, status: number): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key: string) => (key.toLowerCase() === 'content-type' ? 'application/json' : null),
    },
    json: async () => body,
  } as unknown as Response;
}

const FOUNDATION_CAPABILITIES = [
  'API routing and request validation',
  'MongoDB Atlas persistence',
  'Realtime channel',
  'Centralised error handling',
  'Workspace scripts and tests',
];

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});

describe('LandingPage', () => {
  it('renders the name, release boundary and the full foundation scope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ success: false, data: DEGRADED_REPORT }, 503)),
    );

    renderWithProviders(<LandingPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: /geopolitical sandbox/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('not implemented')).toBeInTheDocument();

    FOUNDATION_CAPABILITIES.forEach((capability) => {
      expect(screen.getByRole('heading', { level: 3, name: capability })).toBeInTheDocument();
    });

    expect(screen.getByText(/Vitest, Supertest, React Testing Library/)).toBeInTheDocument();
    expect(screen.getByText('npm run lint')).toBeInTheDocument();
    expect(screen.getByText('npm run build')).toBeInTheDocument();
  });

  it('reports the API as reachable and the database as disconnected on a 503 health response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ success: false, data: DEGRADED_REPORT }, 503)),
    );

    renderWithProviders(<LandingPage />);

    expect(await screen.findByText('Reachable')).toBeInTheDocument();
    expect(screen.getByText('disconnected')).toBeInTheDocument();
    expect(screen.queryByText(/did not respond on port 5000/)).not.toBeInTheDocument();
  });

  it('shows an actionable message when the API cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    renderWithProviders(<LandingPage />);

    expect(await screen.findByText('Unreachable')).toBeInTheDocument();
    expect(screen.getByText(/did not respond on port 5000/)).toBeInTheDocument();
  });

  it('refetches the health report when refresh is pressed', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ success: false, data: DEGRADED_REPORT }, 503));
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<LandingPage />);

    await screen.findByText('Reachable');

    fireEvent.click(screen.getByRole('button', { name: /refresh service status/i }));

    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(1));
  });

  it('reveals the safe health fields through the details disclosure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ success: false, data: DEGRADED_REPORT }, 503)),
    );

    renderWithProviders(<LandingPage />);

    await screen.findByText('Reachable');

    fireEvent.click(screen.getByRole('button', { name: /health details/i }));

    expect(screen.getByText('Server started')).toBeInTheDocument();
    expect(screen.getByText('MONGODB_URI is not configured')).toBeInTheDocument();
  });
});
