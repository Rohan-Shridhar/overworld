import { ArrowRightLeft, Landmark, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDeleteCountry, useTransferProvince } from '@/hooks/use-world';
import { formatGdp, formatPopulation, formatWorldDate } from '@/lib/world-format';
import { cn } from '@/lib/utils';
import { useWorldStore } from '@/store/world-store';
import type {
  CountryDetailPayload,
  CountryFeatureProperties,
  CountryProfile,
  ProvinceSummary,
} from '@/types/world';
import { CountryFormDialog } from './country-form-dialog';
import { ProvinceFormDialog } from './province-form-dialog';

interface CountryPanelProps {
  selected?: CountryFeatureProperties;
  detail?: CountryDetailPayload;
  countries: CountryFeatureProperties[];
  isLoading: boolean;
  onClear: () => void;
}

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'economy', label: 'Economy' },
  { value: 'military', label: 'Military' },
  { value: 'diplomacy', label: 'Diplomacy' },
  { value: 'government', label: 'Government' },
  { value: 'territory', label: 'Territory' },
  { value: 'history', label: 'History' },
] as const;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-[12.5px] text-foreground" title={value}>
        {value}
      </dd>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-sm border border-dashed border-border px-2.5 py-3 text-[11px] leading-5 text-muted-foreground">
      {children}
    </p>
  );
}

function stabilityTone(stability: number): string {
  if (stability >= 70) return 'bg-state-ok';
  if (stability >= 45) return 'bg-state-pending';
  return 'bg-state-degraded';
}

function OverviewTab({ profile }: { profile: CountryProfile }) {
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-2.5">
        <Stat label="capital" value={profile.capital} />
        <Stat label="continent" value={profile.continent} />
        <Stat label="population" value={formatPopulation(profile.population)} />
        <Stat label="gdp" value={formatGdp(profile.gdp)} />
        <Stat label="government" value={profile.governmentType} />
        <Stat label="leader" value={profile.leader} />
        <Stat label="diplomatic status" value={profile.diplomacy.status} />
        <Stat label="provinces" value={String(profile.provinceCount)} />
      </dl>

      <div>
        <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
          <span>political stability</span>
          <span className="text-foreground">{profile.stability}/100</span>
        </div>
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn('h-full rounded-full', stabilityTone(profile.stability))}
            style={{ width: `${profile.stability}%` }}
          />
        </div>
      </div>

      <p className="text-[11.5px] leading-5 text-muted-foreground">{profile.description}</p>
    </div>
  );
}

function EconomyTab({ profile }: { profile: CountryProfile }) {
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-2.5">
        <Stat label="gdp" value={formatGdp(profile.gdp)} />
        <Stat label="gdp growth" value={`${profile.economy.gdpGrowth}%`} />
        <Stat label="inflation" value={`${profile.economy.inflation}%`} />
        <Stat label="national debt" value={`${profile.economy.debt}% of GDP`} />
        <Stat label="currency" value={profile.economy.currency} />
        <Stat
          label="trade balance"
          value={`${profile.economy.tradeBalance > 0 ? '+' : ''}${profile.economy.tradeBalance} bn`}
        />
      </dl>

      <div>
        <h4 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
          resource production
        </h4>
        {profile.economy.resourceProduction.length === 0 ? (
          <div className="mt-1.5">
            <Empty>No production is recorded for this state yet.</Empty>
          </div>
        ) : (
          <ul className="mt-1.5 space-y-1">
            {profile.economy.resourceProduction.map((entry) => (
              <li
                key={entry.resource}
                className="flex items-baseline justify-between gap-3 border-b border-hairline pb-1 font-mono text-[11px]"
              >
                <span className="text-foreground/85">{entry.resource}</span>
                <span className="text-muted-foreground">
                  {entry.output} {entry.unit}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MilitaryTab({ profile }: { profile: CountryProfile }) {
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-2.5">
        <Stat label="total personnel" value={profile.military.personnel.toLocaleString('en-GB')} />
        <Stat label="army" value={profile.military.army.toLocaleString('en-GB')} />
        <Stat label="navy" value={profile.military.navy.toLocaleString('en-GB')} />
        <Stat label="air force" value={profile.military.airForce.toLocaleString('en-GB')} />
      </dl>

      <div>
        <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
          equipment
        </h3>
        <dl className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px]">
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">tanks</dt>
            <dd>{profile.military.equipment.tanks}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">aircraft</dt>
            <dd>{profile.military.equipment.aircraft}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">ships</dt>
            <dd>{profile.military.equipment.ships}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">artillery</dt>
            <dd>{profile.military.equipment.artillery}</dd>
          </div>
        </dl>
      </div>

      <div>
        <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
          bases
        </h3>
        {profile.military.bases.length === 0 ? (
          <div className="mt-1.5">
            <Empty>No installations recorded.</Empty>
          </div>
        ) : (
          <ul className="mt-1 space-y-1">
            {profile.military.bases.map((base) => (
              <li key={base.name} className="flex justify-between gap-2 text-[11.5px]">
                <span className="truncate text-foreground/85">{base.name}</span>
                <span className="shrink-0 font-mono text-[10px] uppercase text-muted-foreground">
                  {base.branch}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
          active deployments
        </h3>
        {profile.military.deployments.length === 0 ? (
          <div className="mt-1.5">
            <Empty>No units are deployed outside their home garrisons.</Empty>
          </div>
        ) : (
          <ul className="mt-1 space-y-1">
            {profile.military.deployments.map((deployment) => (
              <li key={deployment.name} className="flex justify-between gap-2 text-[11.5px]">
                <span className="truncate text-foreground/85">{deployment.name}</span>
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                  {deployment.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function DiplomacyTab({ profile }: { profile: CountryProfile }) {
  const { diplomacy } = profile;

  return (
    <div className="space-y-3">
      <Stat label="diplomatic status" value={diplomacy.status} />

      <div className="grid gap-2.5">
        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            alliances
          </h3>
          <p className="mt-0.5 text-[11.5px] text-foreground/85">
            {diplomacy.alliances.length > 0 ? diplomacy.alliances.join(', ') : 'None declared'}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            active treaties
          </h3>
          {diplomacy.treaties.length === 0 ? (
            <div className="mt-1">
              <Empty>No treaties are on record.</Empty>
            </div>
          ) : (
            <ul className="mt-1 space-y-1">
              {diplomacy.treaties.map((treaty) => (
                <li key={`${treaty.name}-${treaty.partner}`} className="text-[11.5px] text-foreground/85">
                  {treaty.name} <span className="text-muted-foreground">with {treaty.partner}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            rivals
          </h3>
          <p className="mt-0.5 text-[11.5px] text-foreground/85">
            {diplomacy.rivals.length > 0 ? diplomacy.rivals.join(', ') : 'None'}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            sanctions
          </h3>
          <p className="mt-0.5 text-[11.5px] text-foreground/85">
            {diplomacy.sanctions.length > 0 ? diplomacy.sanctions.join(', ') : 'No sanctions in force'}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            trade partners
          </h3>
          <p className="mt-0.5 text-[11.5px] text-foreground/85">
            {diplomacy.tradePartners.length > 0 ? diplomacy.tradePartners.join(', ') : 'None'}
          </p>
        </div>
      </div>

      <Empty>
        Diplomatic mechanics are not implemented. These values are stored state and cannot change
        through gameplay yet.
      </Empty>
    </div>
  );
}

function GovernmentTab({ profile }: { profile: CountryProfile }) {
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-2.5">
        <Stat label="government type" value={profile.governmentType} />
        <Stat label="leader" value={profile.leader} />
        <Stat label="ideology" value={profile.government.ideology} />
        <Stat label="ruling party" value={profile.government.rulingParty} />
        <Stat label="stability" value={`${profile.stability}/100`} />
        <Stat
          label="next election"
          value={
            profile.government.nextElection
              ? formatWorldDate(profile.government.nextElection)
              : 'Not scheduled'
          }
        />
      </dl>

      <Empty>
        Elections are recorded but not simulated. Change this state through the administrative
        editor.
      </Empty>
    </div>
  );
}

function TerritoryTab({
  profile,
  provinces,
  countries,
  godMode,
  onEditProvince,
  onAddProvince,
}: {
  profile: CountryProfile;
  provinces: ProvinceSummary[];
  countries: CountryFeatureProperties[];
  godMode: boolean;
  onEditProvince: (province: ProvinceSummary) => void;
  onAddProvince: () => void;
}) {
  const [provinceId, setProvinceId] = useState('');
  const [targetCode, setTargetCode] = useState('');
  const transfer = useTransferProvince();

  const occupied = provinces.filter(
    (province) => province.currentOwner !== province.currentController,
  );

  const populationShare = useMemo(() => {
    const total = provinces.reduce((sum, province) => sum + province.population, 0) || 1;

    return [...provinces]
      .sort((a, b) => b.population - a.population)
      .slice(0, 5)
      .map((province) => ({
        name: province.name,
        share: Math.round((province.population / total) * 100),
      }));
  }, [provinces]);

  const resourceCounts = useMemo(() => {
    const counts = new Map<string, number>();

    provinces.forEach((province) =>
      province.resources.forEach((resource) => counts.set(resource, (counts.get(resource) ?? 0) + 1)),
    );

    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [provinces]);

  const targets = countries.filter((country) => country.code !== profile.code);

  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-3 gap-2">
        <Stat label="area" value={`${profile.area.toFixed(1)} deg²`} />
        <Stat label="provinces" value={String(provinces.length)} />
        <Stat label="occupied" value={String(occupied.length)} />
      </dl>

      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            provinces
          </h3>
          {godMode ? (
            <button
              type="button"
              onClick={onAddProvince}
              className="flex items-center gap-1 font-mono text-[10px] text-primary hover:underline"
            >
              <Plus className="size-3" aria-hidden="true" /> add
            </button>
          ) : null}
        </div>

        <ul className="mt-1 space-y-1">
          {provinces.map((province) => (
            <li key={province.id} className="border-b border-hairline pb-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 truncate text-[11.5px] text-foreground/90">
                  {province.name}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                  {formatPopulation(province.population)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[9.5px] uppercase tracking-wide text-muted-foreground">
                  {province.terrain} · {province.area.toFixed(2)} deg²
                </span>
                {godMode ? (
                  <button
                    type="button"
                    onClick={() => onEditProvince(province)}
                    className="font-mono text-[10px] text-primary hover:underline"
                  >
                    edit
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {populationShare.length > 0 ? (
        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            population distribution
          </h3>
          <ul className="mt-1 space-y-1">
            {populationShare.map((entry) => (
              <li key={entry.name} className="flex items-center gap-2">
                <span className="w-20 truncate text-[10.5px] text-muted-foreground">{entry.name}</span>
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary/70"
                    style={{ width: `${entry.share}%` }}
                  />
                </span>
                <span className="w-8 text-right font-mono text-[10px]">{entry.share}%</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {resourceCounts.length > 0 ? (
        <div>
          <h3 className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            resource distribution
          </h3>
          <p className="mt-1 text-[11px] leading-5 text-foreground/85">
            {resourceCounts.map(([resource, count]) => `${resource} (${count})`).join(', ')}
          </p>
        </div>
      ) : null}

      {godMode ? (
        <div className="space-y-2 rounded-sm border border-border p-2">
          <h3 className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            <ArrowRightLeft className="size-3" aria-hidden="true" /> transfer province
          </h3>
          <Select value={provinceId} onValueChange={setProvinceId}>
            <SelectTrigger size="sm" className="w-full" aria-label="Province to transfer">
              <SelectValue placeholder="Select province" />
            </SelectTrigger>
            <SelectContent>
              {provinces.map((province) => (
                <SelectItem key={province.id} value={province.id}>
                  {province.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={targetCode} onValueChange={setTargetCode}>
            <SelectTrigger size="sm" className="w-full" aria-label="Destination country">
              <SelectValue placeholder="Destination state" />
            </SelectTrigger>
            <SelectContent>
              {targets.map((country) => (
                <SelectItem key={country.code} value={country.code}>
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full"
            disabled={!provinceId || !targetCode || transfer.isPending}
            onClick={() =>
              transfer.mutate(
                { provinceId, targetCode },
                { onSuccess: () => { setProvinceId(''); setTargetCode(''); } },
              )
            }
          >
            {transfer.isPending ? 'Transferring' : 'Transfer province'}
          </Button>
          {transfer.error ? (
            <p className="text-[10.5px] text-destructive">{transfer.error.message}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function HistoryTab({ profile }: { profile: CountryProfile }) {
  const entries = [...profile.history].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );

  if (entries.length === 0) {
    return <Empty>No events recorded for this country.</Empty>;
  }

  return (
    <ol className="space-y-2">
      {entries.map((entry) => (
        <li key={`${entry.at}-${entry.title}`} className="border-l border-hairline pl-2">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">
            {formatWorldDate(entry.at)} · {entry.kind}
          </p>
          <p className="text-[11.5px] text-foreground">{entry.title}</p>
          {entry.detail ? (
            <p className="text-[10.5px] leading-4 text-muted-foreground">{entry.detail}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function CountryPanel({ selected, detail, countries, isLoading, onClear }: CountryPanelProps) {
  const [tab, setTab] = useState<string>('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [editingProvince, setEditingProvince] = useState<ProvinceSummary | undefined>(undefined);

  const godMode = useWorldStore((state) => state.godMode);
  const remove = useDeleteCountry();
  const profile = detail?.country;
  const provinces = detail?.provinces ?? [];
  const continents = useMemo(
    () => [...new Set(countries.map((country) => country.continent))].sort(),
    [countries],
  );

  if (!selected) {
    return (
      <aside className="flex w-[300px] shrink-0 flex-col border-l border-border bg-card">
        <div className="flex h-9 items-center border-b border-border px-3">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Country dossier
          </h2>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <Landmark className="size-5 text-muted-foreground/60" aria-hidden="true" />
          <p className="text-[12.5px] text-muted-foreground">
            No state selected. Click a state on the map or pick one from the directory to open its
            dossier.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-labelledby="country-panel-heading"
      className="flex w-[392px] shrink-0 flex-col overflow-hidden border-l border-border bg-card"
    >
      <div className="flex items-start gap-2.5 border-b border-border px-3 py-3">
        <span
          className="mt-1 size-3 shrink-0 rounded-[1px]"
          style={{ backgroundColor: selected.colour }}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h2 id="country-panel-heading" className="truncate text-[14px] font-medium">
            {selected.name}
          </h2>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {selected.code} · {selected.continent}
            {profile?.isAdminEdited ? ' · edited' : ''}
          </p>
        </div>

        {godMode ? (
          <>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              aria-label="Edit country statistics"
              className="flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                remove.mutate(selected.code, { onSuccess: onClear });
              }}
              aria-label="Delete country"
              className="flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          </>
        ) : null}

        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      {remove.error ? (
        <p role="alert" className="border-b border-border px-3 py-1.5 text-[10.5px] text-destructive">
          {remove.error.message}
        </p>
      ) : null}

      <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="mx-3 mt-2 w-auto justify-start overflow-x-auto">
          {TABS.map((entry) => (
            <TabsTrigger key={entry.value} value={entry.value} className="shrink-0 px-2 text-[11px]">
              {entry.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
          {isLoading || !profile ? (
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          ) : (
            <>
              <TabsContent value="overview">
                <OverviewTab profile={profile} />
              </TabsContent>
              <TabsContent value="economy">
                <EconomyTab profile={profile} />
              </TabsContent>
              <TabsContent value="military">
                <MilitaryTab profile={profile} />
              </TabsContent>
              <TabsContent value="diplomacy">
                <DiplomacyTab profile={profile} />
              </TabsContent>
              <TabsContent value="government">
                <GovernmentTab profile={profile} />
              </TabsContent>
              <TabsContent value="territory">
                <TerritoryTab
                  profile={profile}
                  provinces={provinces}
                  countries={countries}
                  godMode={godMode}
                  onEditProvince={(province) => {
                    setEditingProvince(province);
                    setProvinceOpen(true);
                  }}
                  onAddProvince={() => {
                    setEditingProvince(undefined);
                    setProvinceOpen(true);
                  }}
                />
              </TabsContent>
              <TabsContent value="history">
                <HistoryTab profile={profile} />
              </TabsContent>
            </>
          )}
        </div>
      </Tabs>

      {profile ? (
        <>
          <CountryFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            continents={continents}
            profile={profile}
          />
          <ProvinceFormDialog
            open={provinceOpen}
            onOpenChange={setProvinceOpen}
            countryCode={profile.code}
            province={editingProvince}
          />
        </>
      ) : null}
    </aside>
  );
}
