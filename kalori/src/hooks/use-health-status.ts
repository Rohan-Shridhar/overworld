import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { fetchHealth, healthKeys } from '@/api/health.api';
import { HEALTH_POLL_INTERVAL_MS } from '@/config/app.config';
import type { ApiError } from '@/lib/api-client';
import type { HealthReport, ServiceState } from '@/types/health';

export interface HealthStatus {
  report: HealthReport | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: ApiError | null;
  /** Whether the API itself answered. A degraded database still means reachable. */
  apiState: ServiceState;
  refresh: () => void;
}

export function useHealthStatus(): HealthStatus {
  const queryClient = useQueryClient();

  const query = useQuery<HealthReport, ApiError>({
    queryKey: healthKeys.report('full'),
    queryFn: ({ signal }) => fetchHealth('full', signal),
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });

  const refresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: healthKeys.all });
  }, [queryClient]);

  const apiState: ServiceState = query.data
    ? // A report arrived, including the 503 'degraded' one.
      'ok'
    : query.isError
      ? 'unknown'
      : 'pending';

  return {
    report: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error ?? null,
    apiState,
    refresh,
  };
}
