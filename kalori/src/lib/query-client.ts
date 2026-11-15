import { QueryClient } from '@tanstack/react-query';

/**
 * Defaults tuned for a status-driven interface: no refetch storms on focus, one
 * retry for transient transport errors, and fresh-enough data between polls.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
    },
  });
}
