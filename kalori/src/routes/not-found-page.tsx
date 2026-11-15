import { Link } from 'react-router-dom';
import { PageShell } from '@/components/layout/page-shell';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader />

      <main className="flex flex-1 items-center">
        <PageShell className="py-20">
          <p className="font-mono text-[11px] text-muted-foreground">404</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.01em]">This route does not exist</h1>
          <p className="mt-2 max-w-[48ch] text-sm leading-6 text-muted-foreground">
            The foundation release serves a single page. Return to it to inspect the running
            system.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-6">
            <Link to="/">Back to overview</Link>
          </Button>
        </PageShell>
      </main>

      <SiteFooter />
    </div>
  );
}
