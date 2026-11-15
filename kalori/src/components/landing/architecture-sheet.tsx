import { Loader2, RefreshCw, TriangleAlert } from 'lucide-react';
import { ArchitectureDiagram } from '@/components/architecture/architecture-diagram';
import { HealthDetails } from '@/components/architecture/health-details';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useHealthStatus } from '@/hooks/use-health-status';
import { useSocketConnection } from '@/hooks/use-socket-connection';
import { formatClockTime, formatCount, formatLatency } from '@/lib/format';
import { useUiStore } from '@/store/ui-store';

/**
 * Live view of the running system. Everything shown here comes from
 * `GET /api/health` plus the Socket.IO handshake; nothing is mocked.
 */
export function ArchitectureSheet() {
  const { report, isFetching, isLoading, isError, apiState, refresh } = useHealthStatus();
  const realtime = useSocketConnection();
  const detailsOpen = useUiStore((state) => state.healthDetailsOpen);
  const toggleHealthDetails = useUiStore((state) => state.toggleHealthDetails);

  const stats = [
    { label: 'last check', value: formatClockTime(report?.checkedAt) },
    { label: 'database latency', value: formatLatency(report?.database.latencyMs) },
    { label: 'realtime clients', value: formatCount(report?.realtime.connectedClients) },
  ];

  return (
    <Card className="gap-0 overflow-hidden rounded-lg border border-border py-0 ring-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="architecture-heading" className="text-sm font-semibold tracking-[-0.01em]">
            Architecture
          </h2>
          <code className="font-mono text-[11px] text-muted-foreground">GET /api/health</code>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={isFetching}
          aria-label="Refresh service status"
        >
          {isFetching ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw aria-hidden="true" />
          )}
          Refresh status
        </Button>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <ArchitectureDiagram
          report={report}
          apiState={apiState}
          isLoading={isLoading}
          realtimeStatus={realtime.status}
        />

        {isError ? (
          <div className="mt-3 flex items-start gap-2 rounded-md border border-state-degraded/30 bg-state-degraded/[0.04] px-3 py-2">
            <TriangleAlert
              className="mt-0.5 size-3.5 shrink-0 text-state-degraded"
              aria-hidden="true"
            />
            <p className="text-[12.5px] leading-5 text-foreground/80">
              The API did not respond on port 5000. Start it from the repository root with{' '}
              <code className="font-mono text-[11px]">npm run dev</code>, then refresh status.
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-hairline px-4 py-2 sm:px-5">
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px]">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-1.5">
              <dt className="text-muted-foreground">{stat.label}</dt>
              <dd className="text-foreground">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <HealthDetails
          report={report}
          open={detailsOpen}
          onToggle={toggleHealthDetails}
        />
      </div>
    </Card>
  );
}
