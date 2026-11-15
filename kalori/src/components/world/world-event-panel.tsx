import { ChevronDown } from 'lucide-react';
import { formatTimestamp, formatWorldDate } from '@/lib/world-format';
import type { WorldSummary } from '@/types/world';

interface WorldEventPanelProps {
  world?: WorldSummary;
  onCollapse: () => void;
}

/**
 * Placeholder feed for the simulation timeline. The only entry is real: the
 * moment this world was generated, with the counts it was seeded with.
 */
export function WorldEventPanel({ world, onCollapse }: WorldEventPanelProps) {
  return (
    <section
      aria-labelledby="events-heading"
      className="flex h-[148px] shrink-0 flex-col border-t border-border bg-card"
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border px-3">
        <h2
          id="events-heading"
          className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
        >
          World events
        </h2>
        <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wide text-muted-foreground">
          feed idle
        </span>
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Collapse world events panel"
          className="ml-auto flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {world ? (
          <ol className="divide-y divide-hairline">
            <li className="flex gap-3 py-2">
              <span className="w-14 shrink-0 font-mono text-[10px] text-muted-foreground">
                {formatTimestamp(world.createdAt)}
              </span>
              <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-wide text-primary">
                foundation
              </span>
              <span className="min-w-0 text-[12px] text-foreground/90">
                {world.name} generated from seed{' '}
                <code className="font-mono text-[11px] text-muted-foreground">{world.seed}</code> —{' '}
                {world.stats.countryCount} states across {world.stats.continentCount} continents,{' '}
                {world.stats.provinceCount} provinces.
              </span>
            </li>
            <li className="flex gap-3 py-2">
              <span className="w-14 shrink-0 font-mono text-[10px] text-muted-foreground">
                {formatWorldDate(world.currentDate).slice(0, 6)}
              </span>
              <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                simulation
              </span>
              <span className="text-[12px] text-muted-foreground">
                Clock set to {formatWorldDate(world.currentDate)}. Advancing the clock, diplomacy,
                warfare and AI are not implemented in this release.
              </span>
            </li>
          </ol>
        ) : (
          <p className="py-4 text-center text-[12px] text-muted-foreground">Loading world…</p>
        )}
      </div>
    </section>
  );
}
