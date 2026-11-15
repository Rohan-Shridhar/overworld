import { cn } from '@/lib/utils';
import type { ServiceState } from '@/types/health';

const TONE_CLASS: Record<ServiceState, string> = {
  ok: 'text-state-ok',
  degraded: 'text-state-degraded',
  pending: 'text-state-pending',
  unknown: 'text-state-idle',
};

interface StatusDotProps {
  tone: ServiceState;
  label: string;
  pulse?: boolean;
  className?: string;
}

/**
 * A dot plus the literal state it represents. Colour never carries the meaning
 * on its own: the label is always present and announced to assistive tech.
 */
export function StatusDot({ tone, label, pulse = false, className }: StatusDotProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2 font-mono text-xs', TONE_CLASS[tone], className)}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full bg-current', tone === 'pending' && 'state-pulse')}
        style={pulse && tone !== 'pending' ? { animation: 'state-pulse 2.4s ease-out 1' } : undefined}
      />
      <span className="text-foreground/80">{label}</span>
    </span>
  );
}
