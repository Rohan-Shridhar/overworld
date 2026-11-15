import { PanelBottom, PanelLeft, PanelRight, Plus, Radio, ShieldHalf } from 'lucide-react';
import { CartographicMark } from '@/components/common/cartographic-mark';
import { Button } from '@/components/ui/button';
import { formatWorldDate } from '@/lib/world-format';
import { cn } from '@/lib/utils';
import { useWorldStore, type PanelKey } from '@/store/world-store';
import type { WorldSummary } from '@/types/world';

interface WorldTopBarProps {
  world?: WorldSummary;
  isLoading: boolean;
  panels: Record<PanelKey, boolean>;
  onTogglePanel: (panel: PanelKey) => void;
  onCreateCountry: () => void;
}

const TOGGLES: Array<{ key: PanelKey; label: string; icon: typeof PanelLeft }> = [
  { key: 'left', label: 'Toggle directory panel', icon: PanelLeft },
  { key: 'right', label: 'Toggle country panel', icon: PanelRight },
  { key: 'events', label: 'Toggle world events panel', icon: PanelBottom },
];

export function WorldTopBar({
  world,
  isLoading,
  panels,
  onTogglePanel,
  onCreateCountry,
}: WorldTopBarProps) {
  const godMode = useWorldStore((state) => state.godMode);
  const toggleGodMode = useWorldStore((state) => state.toggleGodMode);

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border bg-card px-3">
      <div className="flex items-center gap-2.5">
        <CartographicMark size={18} className="text-primary" />
        <div className="leading-none">
          <p className="text-[12.5px] font-medium tracking-tight">Geopolitical Sandbox</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {isLoading ? 'loading world' : (world?.name ?? 'world')} · {world?.slug ?? '—'}
          </p>
        </div>
      </div>

      <div className="hidden items-center gap-2 border-l border-border pl-3 md:flex">
        <span className="font-mono text-[11px]">{world ? formatWorldDate(world.currentDate) : '—'}</span>
        <span className="flex items-center gap-1.5 rounded-sm border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          <Radio className="size-2.5 text-state-ok" aria-hidden="true" />
          {world?.simulationSettings.speed ?? 'paused'}
        </span>
      </div>

      <dl className="ml-auto hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground lg:flex">
        <div className="flex items-center gap-1.5">
          <dt>states</dt>
          <dd className="text-foreground">{world?.stats.countryCount ?? '—'}</dd>
        </div>
        <div className="hidden items-center gap-1.5 xl:flex">
          <dt>provinces</dt>
          <dd className="text-foreground">{world?.stats.provinceCount ?? '—'}</dd>
        </div>
      </dl>

      <div className="flex items-center gap-1 border-l border-border pl-3">
        <Button
          type="button"
          variant={godMode ? 'secondary' : 'ghost'}
          size="sm"
          onClick={toggleGodMode}
          aria-pressed={godMode}
          aria-label="Toggle god mode"
          className={cn('gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em]', godMode && 'text-primary')}
        >
          <ShieldHalf className="size-3.5" aria-hidden="true" />
          {godMode ? 'god mode on' : 'god mode'}
        </Button>

        {godMode ? (
          <Button type="button" size="sm" onClick={onCreateCountry} className="gap-1.5">
            <Plus className="size-3.5" aria-hidden="true" />
            New country
          </Button>
        ) : null}
      </div>

      <div className="flex items-center gap-1 border-l border-border pl-2">
        {TOGGLES.map(({ key, label, icon: Icon }) => (
          <Button
            key={key}
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={panels[key]}
            onClick={() => onTogglePanel(key)}
            className={cn(!panels[key] && 'text-muted-foreground/60')}
          >
            <Icon className="size-4" aria-hidden="true" />
          </Button>
        ))}
      </div>
    </header>
  );
}
