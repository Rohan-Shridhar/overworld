import { useEffect, useRef, useState } from 'react';

const supportsIntersectionObserver = (): boolean =>
  typeof IntersectionObserver !== 'undefined';

/**
 * Reveals an element once it enters the viewport, then stops observing.
 * Starts visible where IntersectionObserver is unavailable (tests, old browsers).
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(() => !supportsIntersectionObserver());

  useEffect(() => {
    const node = ref.current;

    if (!node || !supportsIntersectionObserver()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setIsVisible(true);
          observer.disconnect();
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}
