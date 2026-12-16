'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, CheckCircle, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/components/providers';
import { SITE_CONFIG } from '@/config/site';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { theme, toggleTheme } = useTheme();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (email) setSubmitted(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="flex items-center justify-between p-6">
        <Link href="/" className="inline-flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
          <Leaf className="h-6 w-6" />
          <span className="font-semibold text-lg font-sans">{SITE_CONFIG.name}</span>
        </Link>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex min-h-11 min-w-11 h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </header>

      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md overflow-hidden">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.div
                key="form"
                animate={{ opacity: 1, y: 0 }}
                exit={{ y: -20 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <div className="bg-card rounded-xl shadow-sm border border-border p-8">
                  <div className="mb-6">
                    <h1 className="text-2xl font-semibold text-card-foreground font-sans">Reset your password</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                      Enter your work email and we&apos;ll send you a reset link.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="text-sm font-medium text-foreground">Work email</label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" size="lg">
                      Send reset link
                    </Button>
                  </form>
                </div>

                <p className="text-center text-sm text-muted-foreground mt-5">
                  <Link href="/login/" className="text-primary font-medium hover:underline">
                    ← Back to login
                  </Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="confirmation"
                animate={{ opacity: 1, y: 0 }}
                exit={{ y: -20 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <div className="bg-card rounded-xl shadow-sm border border-border p-8 text-center">
                  <div className="flex justify-center mb-5">
                    <CheckCircle className="h-14 w-14 text-primary" strokeWidth={1.5} />
                  </div>
                  <h1 className="text-2xl font-semibold text-card-foreground font-sans mb-2">Check your email</h1>
                  <p className="text-muted-foreground text-sm mb-6">
                    We&apos;ve sent a reset link to <span className="font-medium text-foreground">{email}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-sm text-primary hover:underline"
                  >
                    Resend email
                  </button>
                </div>

                <p className="text-center text-sm text-muted-foreground mt-5">
                  <Link href="/login/" className="text-primary font-medium hover:underline">
                    ← Back to login
                  </Link>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
