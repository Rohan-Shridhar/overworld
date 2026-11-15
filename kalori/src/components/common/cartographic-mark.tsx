import { cn } from '@/lib/utils';

interface CartographicMarkProps {
  className?: string;
  size?: number;
}

/**
 * The product mark: a graticule tile — a square frame crossed by one meridian
 * and one parallel, with the frame broken on the north-east edge.
 */
export function CartographicMark({ className, size = 22 }: CartographicMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <path d="M3 8V4.5A1.5 1.5 0 0 1 4.5 3H8" />
      <path d="M16 3h3.5A1.5 1.5 0 0 1 21 4.5V8" />
      <path d="M21 16v3.5a1.5 1.5 0 0 1-1.5 1.5H16" />
      <path d="M8 21H4.5A1.5 1.5 0 0 1 3 19.5V16" />
      <path d="M12 3v18" strokeDasharray="1 2.5" opacity="0.7" />
      <path d="M3 12h18" strokeDasharray="1 2.5" opacity="0.7" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
