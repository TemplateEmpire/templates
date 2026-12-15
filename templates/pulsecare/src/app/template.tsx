"use client";

import { motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { dramaticPageEnter } from "@/lib/animations/dramatic";

export default function Template({ children }: { children: React.ReactNode }) {
  const prefersReduced = !useMotionSafe();

  if (prefersReduced) {
    return <div className="flex min-h-screen flex-col">{children}</div>;
  }

  return (
    <motion.div
      variants={dramaticPageEnter}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex min-h-screen flex-col"
    >
      {children}
    </motion.div>
  );
}
