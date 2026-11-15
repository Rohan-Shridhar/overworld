import { CartographicMark } from '@/components/common/cartographic-mark';
import { APP_NAME, APP_VERSION } from '@/config/app.config';
import { PageShell } from './page-shell';

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <PageShell className="flex flex-col gap-2 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
          <CartographicMark size={16} />
          <span>{APP_NAME}</span>
          <span className="font-mono text-[11px]">v{APP_VERSION}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] text-muted-foreground">
          <span>simulation engine: not implemented</span>
          <span>Apache 2.0 licence</span>
        </div>
      </PageShell>
    </footer>
  );
}
