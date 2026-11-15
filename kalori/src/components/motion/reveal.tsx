import type { CSSProperties, ReactNode } from 'react';
import { useScrollReveal } from '@/hooks/use-scroll-reveal';
import { cn } from '@/lib/utils';

interface RevealProps {
  children: ReactNode;
  /** Position in its group; drives the stagger delay. */
  index?: number;
  className?: string;
}

/** Fades and lifts its children once, when they first enter the viewport. */
export function Reveal({ children, index = 0, className }: RevealProps) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-visible={isVisible}
      style={{ '--reveal-index': index } as CSSProperties}
      className={cn('reveal-item', className)}
    >
      {children}
    </div>
  );
}
