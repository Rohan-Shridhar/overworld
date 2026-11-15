import { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { LandingPage } from '@/routes/landing-page';
import { NotFoundPage } from '@/routes/not-found-page';
import { RouteErrorPage } from '@/routes/route-error-page';

// MapLibre and the world screen are only needed once the user opens the atlas,
// so the landing page does not pay for them.
const WorldPage = lazy(() =>
  import('@/routes/world-page').then((module) => ({ default: module.WorldPage })),
);

function WorldRoute() {
  return (
    <Suspense
      fallback={
        <div className="dark flex h-svh items-center justify-center bg-background">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            loading atlas
          </p>
        </div>
      }
    >
      <WorldPage />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/world',
    element: <WorldRoute />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
