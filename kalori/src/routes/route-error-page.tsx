import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { PageShell } from '@/components/layout/page-shell';
import { Button } from '@/components/ui/button';

export function RouteErrorPage() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'An unexpected error occurred while rendering this page';

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <main className="flex flex-1 items-center">
        <PageShell className="py-20">
          <p className="font-mono text-[11px] text-muted-foreground">render error</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.01em]">The page failed to load</h1>
          <p className="mt-2 max-w-[60ch] break-words font-mono text-[12px] leading-6 text-state-degraded">
            {message}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-6">
            <Link to="/">Back to overview</Link>
          </Button>
        </PageShell>
      </main>
    </div>
  );
}
