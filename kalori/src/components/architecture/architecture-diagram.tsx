import { ArrowDown, Database, Monitor, Radio, Server } from 'lucide-react';
import { StatusDot } from '@/components/common/status-dot';
import { Skeleton } from '@/components/ui/skeleton';
import { DATABASE_STATE_LABEL, DATABASE_STATE_TONE, SERVICE_STATE_LABEL, formatLatency } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { HealthReport, RealtimeStatus, ServiceState } from '@/types/health';
import { ArchitectureNode } from './architecture-node';

interface ArchitectureDiagramProps {
  report?: HealthReport;
  apiState: ServiceState;
  isLoading: boolean;
  realtimeStatus: RealtimeStatus;
}

const REALTIME_TONE: Record<RealtimeStatus, ServiceState> = {
  connected: 'ok',
  connecting: 'pending',
  disconnected: 'degraded',
};

function Connector({
  label,
  orientation,
  className,
}: {
  label: string;
  orientation: 'horizontal' | 'vertical';
  className?: string;
}) {
  if (orientation === 'vertical') {
    return (
      <div
        className={cn('flex flex-col items-center justify-center gap-1', className)}
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] leading-none text-muted-foreground">{label}</span>
        <ArrowDown className="size-3 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-1.5', className)} aria-hidden="true">
      <span className="font-mono text-[10px] leading-none text-muted-foreground">{label}</span>
      <svg className="h-[2px] w-full overflow-visible text-border" preserveAspectRatio="none">
        <line
          x1="0"
          y1="1"
          x2="100%"
          y2="1"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          className="connector-flow"
        />
      </svg>
    </div>
  );
}

export function ArchitectureDiagram({
  report,
  apiState,
  isLoading,
  realtimeStatus,
}: ArchitectureDiagramProps) {
  const databaseStatus = report?.database.status;
  const databaseTone: ServiceState = databaseStatus
    ? DATABASE_STATE_TONE[databaseStatus]
    : apiState === 'unknown'
      ? 'unknown'
      : 'pending';
  const databaseLabel = databaseStatus
    ? DATABASE_STATE_LABEL[databaseStatus]
    : apiState === 'unknown'
      ? 'unreachable'
      : 'checking';

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,0.9fr)_72px_minmax(0,1.55fr)] lg:items-center">
      <ArchitectureNode
        kind="client"
        icon={Monitor}
        title="Browser client"
        detail="React 19 · Vite"
        facts={[
          { label: 'http', value: '/api' },
          { label: 'ws', value: '/socket.io' },
        ]}
        className="lg:self-center"
      />

      <Connector label="same origin" orientation="horizontal" className="hidden lg:flex" />

      <div className="rounded-md border border-dashed border-border bg-sheet/70 p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <span className="flex items-center gap-1.5 font-mono text-[10px] leading-none text-muted-foreground">
            <Server className="size-3" aria-hidden="true" />
            server
          </span>
          <span className="font-mono text-[10px] leading-none text-muted-foreground">
            localhost:5000
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <ArchitectureNode
            kind="api"
            icon={Server}
            title="Express API"
            detail="Node.js · TypeScript"
            facts={[{ label: 'health', value: '/api/health' }]}
            status={
              isLoading ? (
                <Skeleton className="h-3 w-20" />
              ) : (
                <StatusDot tone={apiState} label={SERVICE_STATE_LABEL[apiState]} pulse />
              )
            }
          />

          <ArchitectureNode
            kind="realtime"
            icon={Radio}
            title="Socket.IO channel"
            detail="websocket transport"
            facts={[{ label: 'clients', value: String(report?.realtime.connectedClients ?? 0) }]}
            status={
              isLoading ? (
                <Skeleton className="h-3 w-20" />
              ) : (
                <StatusDot tone={REALTIME_TONE[realtimeStatus]} label={realtimeStatus} />
              )
            }
          />
        </div>
      </div>

      <div className="hidden lg:block" aria-hidden="true" />
      <Connector label="mongoose" orientation="vertical" className="hidden lg:flex" />

      <ArchitectureNode
        kind="database"
        icon={Database}
        title="MongoDB Atlas"
        detail={report?.database.databaseName ?? 'cluster via MONGODB_URI'}
        facts={[{ label: 'latency', value: formatLatency(report?.database.latencyMs) }]}
        status={
          isLoading ? (
            <Skeleton className="h-3 w-20" />
          ) : (
            <StatusDot tone={databaseTone} label={databaseLabel} />
          )
        }
        className="lg:w-[72%]"
      />
    </div>
  );
}
