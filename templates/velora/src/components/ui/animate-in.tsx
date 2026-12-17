'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface AnimateInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  /** Set to 'viewport' to animate on scroll into view instead of on mount */
  trigger?: 'mount' | 'viewport';
}

export function AnimateIn({
  children,
  delay = 0,
  className,
  trigger = 'mount',
}: AnimateInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (trigger !== 'viewport') return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { el.classList.add('is-visible'); observer.disconnect(); } },
      { rootMargin: '-60px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [trigger]);

  if (trigger === 'viewport') {
    return (
      <div
        ref={ref}
        className={`animate-on-scroll ${className ?? ''}`}
        /* dynamic --delay: calculated from delay prop at runtime */
        style={{ '--delay': `${delay}s` } as React.CSSProperties}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`animate-fade-in-up ${className ?? ''}`}
      /* dynamic --delay: calculated from delay prop at runtime */
      style={{ '--delay': `${delay}s` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

interface StaggerContainerProps {
  children: ReactNode;
  staggerDelay?: number;
  className?: string;
}

export function StaggerContainer({
  children,
  className,
}: StaggerContainerProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`animate-fade-in-up ${className ?? ''}`}>
      {children}
    </div>
  );
}
