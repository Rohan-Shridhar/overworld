import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MAP_MODES } from '@/config/map-modes';
import { formatPopulation } from '@/lib/world-format';
import { cn } from '@/lib/utils';
import { useWorldStore } from '@/store/world-store';
import type { CountryFeatureProperties, MapMode } from '@/types/world';

type SortKey = 'name' | 'population' | 'gdp' | 'stability';

interface WorldSidebarProps {
  countries: CountryFeatureProperties[];
  continents: string[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
  hoveredName: string | null;
  onHoverName: (name: string | null) => void;
}

const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: 'name', label: 'Name' },
  { value: 'population', label: 'Population' },
  { value: 'gdp', label: 'GDP' },
  { value: 'stability', label: 'Stability' },
];

/** Country directory: search, continent filter, sorting and quick selection. */
export function WorldSidebar({
  countries,
  continents,
  selectedCode,
  onSelect,
  hoveredName,
  onHoverName,
}: WorldSidebarProps) {
  const mode = useWorldStore((state) => state.mode);
  const setMode = useWorldStore((state) => state.setMode);
  const search = useWorldStore((state) => state.search);
  const setSearch = useWorldStore((state) => state.setSearch);
  const [continent, setContinent] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('name');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    const result = countries.filter((country) => {
      const matchesContinent = continent === 'all' || country.continent === continent;
      const matchesTerm =
        !term ||
        country.name.toLowerCase().includes(term) ||
        country.code.toLowerCase().includes(term) ||
        country.capital.toLowerCase().includes(term) ||
        country.continent.toLowerCase().includes(term);

      return matchesContinent && matchesTerm;
    });

    return result.sort((a, b) => {
      if (sort === 'population') return b.population - a.population;
      if (sort === 'gdp') return b.gdp - a.gdp;
      if (sort === 'stability') return b.stability - a.stability;

      return a.name.localeCompare(b.name);
    });
  }, [countries, search, continent, sort]);

  return (
    <aside className="flex w-[288px] shrink-0 flex-col overflow-hidden border-r border-border bg-card">
      <section className="border-b border-border px-3 py-2.5" aria-labelledby="map-modes-heading">
        <h2
          id="map-modes-heading"
          className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
        >
          Map mode
        </h2>
        <div className="grid grid-cols-2 gap-1">
          {MAP_MODES.map((entry) => {
            const Icon = entry.icon;
            const active = entry.id === mode;

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setMode(entry.id as MapMode)}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-1.5 rounded-sm border px-1.5 py-1.5 text-left text-[11px] transition-colors',
                  active
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-transparent text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{entry.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col" aria-labelledby="directory-heading">
        <div className="border-b border-border px-3 py-2.5">
          <div className="flex items-baseline justify-between">
            <h2
              id="directory-heading"
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
            >
              Country directory
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground">
              {filtered.length}/{countries.length}
            </span>
          </div>

          <label className="mt-2 flex items-center gap-1.5 rounded-sm border border-border bg-background px-2 py-1.5 focus-within:border-ring">
            <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search states"
              aria-label="Search states by name, code, capital or continent"
              className="w-full bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground/70"
            />
          </label>

          <div className="mt-2 flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setContinent('all')}
              aria-pressed={continent === 'all'}
              className={cn(
                'rounded-sm border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wide transition-colors',
                continent === 'all'
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              all
            </button>
            {continents.map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setContinent(entry)}
                aria-pressed={continent === entry}
                className={cn(
                  'rounded-sm border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wide transition-colors',
                  continent === entry
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {entry.slice(0, 4)}
              </button>
            ))}
          </div>

          <label className="mt-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[9.5px] uppercase tracking-wide text-muted-foreground">
              sort
            </span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              aria-label="Sort states"
              className="rounded-sm border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-foreground outline-none focus-visible:border-ring"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ul className="min-h-0 flex-1 overflow-y-auto">
          {filtered.map((country) => {
            const selected = country.code === selectedCode;
            const hovered = country.name === hoveredName;

            return (
              <li key={country.code}>
                <button
                  type="button"
                  onClick={() => onSelect(country.code)}
                  onMouseEnter={() => onHoverName(country.name)}
                  onMouseLeave={() => onHoverName(null)}
                  aria-current={selected ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-center gap-2 border-b border-hairline px-3 py-2 text-left transition-colors',
                    selected ? 'bg-accent' : hovered ? 'bg-accent/60' : 'hover:bg-accent/40',
                  )}
                >
                  <span
                    className="size-2.5 shrink-0 rounded-[1px]"
                    style={{ backgroundColor: country.colour }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] text-foreground">
                      {country.name}
                    </span>
                    <span className="block truncate font-mono text-[10px] text-muted-foreground">
                      {country.code} · {country.continent}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {formatPopulation(country.population)}
                  </span>
                </button>
              </li>
            );
          })}

          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-[12px] text-muted-foreground">
              No state matches the current filters.
            </li>
          ) : null}
        </ul>
      </section>
    </aside>
  );
}
