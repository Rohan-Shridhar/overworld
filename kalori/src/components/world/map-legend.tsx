import { getMapMode } from '@/config/map-modes';
import type { MapMode } from '@/types/world';

interface MapLegendProps {
  mode: MapMode;
}

/** Legend for the active map mode. Unimplemented modes say so instead of faking data. */
export function MapLegend({ mode }: MapLegendProps) {
  const definition = getMapMode(mode);

  return (
    <div className="pointer-events-none absolute bottom-4 left-4 z-10 w-[220px] rounded-sm border border-border bg-card/95 shadow-lg">
      <div className="flex items-center justify-between border-b border-border px-2.5 py-1.5">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
          {definition.label}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground/70">
          {definition.implemented ? 'live' : 'no data'}
        </span>
      </div>

      <ul className="space-y-1 px-2.5 py-2">
        {definition.legend.map((entry) => (
          <li key={entry.label} className="flex items-center gap-2">
            <span
              className="size-2 shrink-0 rounded-[1px]"
              style={{ backgroundColor: entry.swatch }}
              aria-hidden="true"
            />
            <span className="flex-1 text-[11px] text-foreground/85">{entry.label}</span>
            {entry.note ? (
              <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground/70">
                {entry.note}
              </span>
            ) : null}
          </li>
        ))}
      </ul>

      {!definition.implemented ? (
        <p className="border-t border-border px-2.5 py-1.5 text-[10px] leading-4 text-muted-foreground">
          {definition.summary}. Layer data arrives with the simulation engine.
        </p>
      ) : null}
    </div>
  );
}
