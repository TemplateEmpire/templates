'use client';

import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { DURATION, EASE } from '@/lib/motion-tokens';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: DURATION.smooth,
        ease: EASE.outQuart,
      }}
    >
      {children}
    </motion.div>
  );
}
