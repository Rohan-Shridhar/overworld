import { Check, Copy } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { COPY_FEEDBACK_DURATION_MS } from '@/config/app.config';
import { copyTextToClipboard } from '@/lib/clipboard';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/ui-store';

interface CommandBlockProps {
  id: string;
  command: string;
  className?: string;
}

/** A single copyable command. Feedback is announced and also shown on the icon. */
export function CommandBlock({ id, command, className }: CommandBlockProps) {
  const copied = useUiStore((state) => state.copiedCommandId === id);
  const setCopiedCommandId = useUiStore((state) => state.setCopiedCommandId);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    const succeeded = await copyTextToClipboard(command);

    if (!succeeded) return;

    setCopiedCommandId(id);

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedCommandId(null), COPY_FEEDBACK_DURATION_MS);
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded-md border border-hairline bg-sheet py-1.5 pl-3 pr-1.5',
        className,
      )}
    >
      <code className="min-w-0 overflow-x-auto whitespace-pre font-mono text-[12px] leading-6 text-foreground">
        {command}
      </code>

      <div className="flex shrink-0 items-center">
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? `${command} copied to clipboard` : ''}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleCopy}
          aria-label={copied ? `Copied: ${command}` : `Copy command: ${command}`}
          title={copied ? 'Copied' : 'Copy command'}
        >
          {copied ? (
            <Check className="text-state-ok" aria-hidden="true" />
          ) : (
            <Copy className="text-muted-foreground" aria-hidden="true" />
          )}
        </Button>
      </div>
    </div>
  );
}
