import type { DatabaseStatus, ServiceState } from '@/types/health';

const EMPTY = '—';

const pad = (value: number) => String(value).padStart(2, '0');

/** '14:32:08' in local time, or a dash when the value is missing or invalid. */
export function formatClockTime(iso: string | null | undefined): string {
  if (!iso) return '—';

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleTimeString(undefined, {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatUptime(totalSeconds: number | null | undefined): string {
  if (totalSeconds === null || totalSeconds === undefined || Number.isNaN(totalSeconds)) {
    return '—';
  }

  const total = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`;
  if (minutes > 0) return `${minutes}m ${pad(seconds)}s`;

  return `${seconds}s`;
}

export function formatLatency(latencyMs: number | null | undefined): string {
  if (latencyMs === null || latencyMs === undefined) return '—';
  return `${Math.round(latencyMs)} ms`;
}

export function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return String(value);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Short literal state labels — never a generic 'Active'. */
export const SERVICE_STATE_LABEL: Record<ServiceState, string> = {
  ok: 'Reachable',
  degraded: 'Degraded',
  pending: 'Checking',
  unknown: 'Unreachable',
};

export const DATABASE_STATE_LABEL: Record<DatabaseStatus, string> = {
  connected: 'connected',
  connecting: 'connecting',
  disconnecting: 'closing',
  disconnected: 'disconnected',
};

export const DATABASE_STATE_TONE: Record<DatabaseStatus, ServiceState> = {
  connected: 'ok',
  connecting: 'pending',
  disconnecting: 'pending',
  disconnected: 'degraded',
};

export { EMPTY as EMPTY_VALUE };
