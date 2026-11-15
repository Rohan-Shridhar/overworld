import type { ReactNode } from 'react';
import { QueryProvider } from './query-provider';

/**
 * Application-wide providers. Routing lives in `app/router.tsx` because the
 * RouterProvider must wrap the tree in one place.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}
