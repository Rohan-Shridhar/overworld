import { AlertTriangle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CountryFormDialog } from '@/components/world/country-form-dialog';
import { CountryPanel } from '@/components/world/country-panel';
import { MapLegend } from '@/components/world/map-legend';
import { WorldEventPanel } from '@/components/world/world-event-panel';
import { WorldMap } from '@/components/world/world-map';
import { WorldSidebar } from '@/components/world/world-sidebar';
import { WorldTopBar } from '@/components/world/world-top-bar';
import { Button } from '@/components/ui/button';
import { useCountryProfile, useProvinces, useWorld } from '@/hooks/use-world';
import { useWorldStore } from '@/store/world-store';

export function WorldPage() {
  const worldQuery = useWorld();
  const provinceQuery = useProvinces(Boolean(worldQuery.data));
  const selectedCode = useWorldStore((state) => state.selectedCode);
  const detailQuery = useCountryProfile(selectedCode);
  const [createOpen, setCreateOpen] = useState(false);

  const mode = useWorldStore((state) => state.mode);
  const selectCountry = useWorldStore((state) => state.selectCountry);
  const hoveredName = useWorldStore((state) => state.hoveredName);
  const setHoveredName = useWorldStore((state) => state.setHoveredName);
  const leftPanelOpen = useWorldStore((state) => state.leftPanelOpen);
  const rightPanelOpen = useWorldStore((state) => state.rightPanelOpen);
  const eventPanelOpen = useWorldStore((state) => state.eventPanelOpen);
  const togglePanel = useWorldStore((state) => state.togglePanel);

  const countryFeatures = worldQuery.data?.countries.features;

  const countries = useMemo(
    () => (countryFeatures ?? []).map((feature) => feature.properties),
    [countryFeatures],
  );

  const continents = useMemo(
    () => [...new Set(countries.map((country) => country.continent))].sort(),
    [countries],
  );

  const selected = countries.find((country) => country.code === selectedCode);

  return (
    <div className="dark flex h-svh flex-col overflow-hidden bg-background text-foreground">
      <WorldTopBar
        world={worldQuery.data?.world}
        isLoading={worldQuery.isLoading}
        panels={{ left: leftPanelOpen, right: rightPanelOpen, events: eventPanelOpen }}
        onTogglePanel={togglePanel}
        onCreateCountry={() => setCreateOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        {leftPanelOpen ? (
          <WorldSidebar
            countries={countries}
            continents={continents}
            selectedCode={selectedCode}
            onSelect={selectCountry}
            hoveredName={hoveredName}
            onHoverName={setHoveredName}
          />
        ) : null}

        <main className="relative min-w-0 flex-1 bg-[#070b11]">
          {worldQuery.isError ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
              <AlertTriangle className="size-5 text-state-degraded" aria-hidden="true" />
              <p className="text-[13px]">The world could not be loaded.</p>
              <p className="max-w-[42ch] text-[12px] leading-5 text-muted-foreground">
                Check that the API is running on port 5000 and that MONGODB_URI points at a
                reachable Atlas cluster.
              </p>
              <Button size="sm" variant="outline" onClick={() => void worldQuery.refetch()}>
                Retry
              </Button>
            </div>
          ) : worldQuery.isLoading ? (
            <div className="flex h-full items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                generating atlas
              </p>
            </div>
          ) : (
            <WorldMap
              countries={worldQuery.data?.countries}
              provinces={provinceQuery.data}
              mode={mode}
              selectedCode={selectedCode}
              onSelect={selectCountry}
              onHover={setHoveredName}
            />
          )}

          <MapLegend mode={mode} />
        </main>

        {rightPanelOpen ? (
          <CountryPanel
            selected={selected}
            detail={detailQuery.data}
            countries={countries}
            isLoading={detailQuery.isLoading}
            onClear={() => selectCountry(null)}
          />
        ) : null}
      </div>

      {eventPanelOpen ? (
        <WorldEventPanel world={worldQuery.data?.world} onCollapse={() => togglePanel('events')} />
      ) : null}

      <CountryFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        continents={continents}
      />
    </div>
  );
}
