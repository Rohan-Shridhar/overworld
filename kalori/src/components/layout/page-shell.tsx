import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageShellProps {
  children: ReactNode;
  className?: string;
}

/** Centred content column shared by the header, every section and the footer. */
export function PageShell({ children, className }: PageShellProps) {
  return (
    <div className={cn('mx-auto w-full max-w-[1360px] px-5 lg:px-10', className)}>{children}</div>
  );
}

interface SectionProps {
  id: string;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}

/** A page section with the shared hairline rule, rhythm and anchor offset. */
export function Section({ id, children, className, labelledBy }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn('scroll-mt-6 border-t border-border py-12 lg:py-16', className)}
    >
      <PageShell>{children}</PageShell>
    </section>
  );
}
