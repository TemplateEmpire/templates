"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="relative overflow-hidden min-h-[60vh] flex items-center">
        {/* Background orb */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="w-[600px] h-[600px] rounded-full blur-3xl opacity-10"
            style={{ backgroundImage: "var(--gradient-hero)" }}
          />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 25 }}
          >
            <p className="text-sm font-semibold text-(--primary) uppercase tracking-widest mb-4">404</p>
            <h1 className="font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl text-(--fg) tracking-tight mb-6">
              Page not found
            </h1>
            <p className="text-xl text-(--muted-fg) max-w-md mx-auto mb-8">
              Sorry, we couldn&apos;t find the page you&apos;re looking for. It may have been moved or deleted.
            </p>
            <Button size="lg" asChild>
              <Link href="/" className="inline-flex items-center gap-2">
                <ArrowLeft size={18} />
                Back to home
              </Link>
            </Button>
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}
