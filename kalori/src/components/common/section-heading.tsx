import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  id: string;
  title: string;
  meta?: ReactNode;
  className?: string;
}

/** Section title with an optional factual count or label on the right. */
export function SectionHeading({ id, title, meta, className }: SectionHeadingProps) {
  return (
    <div className={cn('mb-6 flex flex-wrap items-baseline justify-between gap-3', className)}>
      <h2 id={id} className="text-xl font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      {meta ? <div className="font-mono text-xs text-muted-foreground">{meta}</div> : null}
    </div>
  );
}
