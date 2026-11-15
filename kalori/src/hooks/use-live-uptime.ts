import { useEffect, useState } from 'react';

/**
 * Ticks the server uptime forward every second.
 *
 * Elapsed time is derived from the report's own `checkedAt` timestamp rather than
 * from local state, so a fresh report corrects any drift on its own and the hook
 * never needs to reset state when the baseline changes.
 */
export function useLiveUptime(
  baseSeconds: number | null | undefined,
  checkedAt: string | null | undefined,
): number | null {
  const [now, setNow] = useState(() => Date.now());
  const isActive = typeof baseSeconds === 'number' && Boolean(checkedAt);

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => setNow(Date.now()), 1_000);

    return () => clearInterval(timer);
  }, [isActive, checkedAt]);

  if (!isActive) return null;

  const anchor = Date.parse(checkedAt as string);

  if (Number.isNaN(anchor)) return baseSeconds as number;

  const elapsedSeconds = Math.max(0, Math.floor((now - anchor) / 1_000));

  return (baseSeconds as number) + elapsedSeconds;
}
