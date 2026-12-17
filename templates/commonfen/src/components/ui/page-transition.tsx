'use client';

import { MotionConfig, motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { DURATION, EASE } from '@/lib/motion-tokens';

/**
 * Fades each page in. `reducedMotion="user"` drops the slide for people who ask
 * for less motion, without changing the markup the server already sent.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  );
}
