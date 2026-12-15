'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { Stethoscope, UserPlus, Upload } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

export default function EmptyPatientsPage() {
  const [toast, setToast] = useState(false);
  const prefersReducedMotion = !useMotionSafe();

  function handleAddPatient() {
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  }

  return (
    <DashboardShell title="Patients">
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] text-center px-4">
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-md w-full"
        >
          {/* Illustration */}
          <motion.div
            initial={false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: prefersReducedMotion ? 0 : 0.15, duration: 0.45, ease: 'easeOut' }}
            className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-6"
          >
            <Stethoscope className="h-12 w-12 text-primary" aria-hidden="true" />
          </motion.div>

          {/* Heading */}
          <motion.h2
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: prefersReducedMotion ? 0 : 0.25, duration: 0.4 }}
            className="text-2xl font-bold text-foreground font-display mb-3"
          >
            No patients yet
          </motion.h2>

          {/* Subtext */}
          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: prefersReducedMotion ? 0 : 0.32, duration: 0.4 }}
            className="text-muted-foreground text-sm leading-relaxed mb-8"
          >
            Add your first patient to get started. Their health timeline, vitals, lab results,
            and appointment history will all appear here once their record is created.
          </motion.p>

          {/* Actions */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: prefersReducedMotion ? 0 : 0.4, duration: 0.4 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <button
              onClick={handleAddPatient}
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Add first patient
            </button>
            <button className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors">
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import from EHR
            </button>
          </motion.div>
        </motion.div>

        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key="toast"
              initial={false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 8, scale: prefersReducedMotion ? 1 : 0.96 }}
              transition={{ duration: 0.25 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-xl bg-foreground text-background text-sm font-medium shadow-xl z-50"
              role="status"
              aria-live="polite"
            >
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              Coming soon: patient creation is in development!
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardShell>
  );
}
