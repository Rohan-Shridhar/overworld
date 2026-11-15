import { HEALTH_ENDPOINT } from '@/config/app.config';
import { apiRequest } from '@/lib/api-client';
import type { HealthDetail, HealthReport } from '@/types/health';

export const healthKeys = {
  all: ['health'] as const,
  report: (detail: HealthDetail) => [...healthKeys.all, detail] as const,
};

/**
 * Reads the health report. A 503 response still carries the report, so it is
 * allowed through as data: "degraded because MongoDB is unreachable" is what the
 * page exists to show, not a failure to fetch.
 */
export function fetchHealth(detail: HealthDetail, signal?: AbortSignal): Promise<HealthReport> {
  return apiRequest<HealthReport>(`${HEALTH_ENDPOINT}?detail=${detail}`, {
    signal,
    allowStatuses: [503],
  });
}
