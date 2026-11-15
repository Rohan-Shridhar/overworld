import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLiveUptime } from '@/hooks/use-live-uptime';
import { formatClockTime, formatCount, formatDate, formatUptime } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { HealthReport } from '@/types/health';

interface HealthDetailsProps {
  report?: HealthReport;
  open: boolean;
  onToggle: () => void;
}

/**
 * Disclosure with the safe fields of the health report. Connection strings,
 * hosts and credentials are never included.
 */
export function HealthDetails({ report, open, onToggle }: HealthDetailsProps) {
  const uptime = useLiveUptime(report?.uptimeSeconds, report?.checkedAt);

  const rows = [
    { label: 'Environment', value: report?.app.environment ?? '—' },
    { label: 'Version', value: report?.app.version ?? '—' },
    { label: 'Uptime', value: formatUptime(uptime) },
    { label: 'Server started', value: formatDate(report?.app.startedAt) },
    { label: 'Database', value: report?.database.databaseName ?? '—' },
    { label: 'Scenarios stored', value: formatCount(report?.database.scenarioCount) },
    { label: 'Realtime clients', value: formatCount(report?.realtime.connectedClients) },
    { label: 'Checked at', value: formatClockTime(report?.checkedAt) },
  ];

  return (
    <div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={open ? 'health-details' : undefined}
        className="text-muted-foreground"
      >
        {open ? 'Hide details' : 'Health details'}
        <ChevronDown
          className={cn('transition-transform duration-200', open && 'rotate-180')}
          aria-hidden="true"
        />
      </Button>

      {open ? (
        <div id="health-details" className="mt-3 border-t border-hairline pt-3">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-[11px] leading-5 sm:grid-cols-4">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="truncate text-foreground" title={row.value}>
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {report?.database.lastError ? (
            <p className="mt-3 flex gap-2 font-mono text-[11px] leading-5 text-state-degraded">
              <span className="shrink-0 text-muted-foreground">last connection error</span>
              <span className="min-w-0 break-words">{report.database.lastError}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
