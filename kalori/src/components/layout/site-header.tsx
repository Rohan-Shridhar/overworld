import { CartographicMark } from '@/components/common/cartographic-mark';
import { APP_NAME, APP_VERSION } from '@/config/app.config';
import { cn } from '@/lib/utils';
import { PageShell } from './page-shell';

const NAV_ITEMS = [
  { label: 'Architecture', href: '#architecture' },
  { label: 'Foundation', href: '#foundation' },
  { label: 'Technology', href: '#technology' },
  { label: 'Run locally', href: '#run-locally' },
] as const;

const linkClass =
  'rounded-sm px-2 py-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <PageShell className="flex h-14 items-center justify-between gap-4 lg:h-16">
        <a
          href="/"
          className="flex items-center gap-2.5 rounded-sm text-sm font-medium focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CartographicMark className="text-foreground" />
          <span>{APP_NAME}</span>
        </a>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={navLinkClass()}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <span className="font-mono text-[11px] text-muted-foreground">v{APP_VERSION}</span>
      </PageShell>

      <div className="border-t border-hairline md:hidden">
        <PageShell>
          <nav aria-label="Sections">
            <ul className="flex flex-wrap items-center gap-x-2 py-1.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={navLinkClass('text-[12.5px]')}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </PageShell>
      </div>
    </header>
  );
}

function navLinkClass(extra?: string) {
  return cn(linkClass, extra);
}
