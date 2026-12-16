'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Building2, BarChart3, Target, CheckCircle, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/components/providers';
import { SITE_CONFIG } from '@/config/site';

type Direction = 1 | -1;

const INDUSTRIES = ['Manufacturing', 'Energy', 'Real Estate', 'Retail', 'Transportation', 'Financial Services', 'Healthcare', 'Technology', 'Other'];
const EMP_COUNTS = ['1–50', '51–200', '201–1000', '1000+'];
const COUNTRIES = ['United States', 'United Kingdom', 'Germany', 'France', 'Canada', 'Australia', 'Japan', 'Singapore', 'India', 'Brazil'];

const GOALS = [
  { id: 'csrd', label: 'CSRD / Regulatory Compliance', icon: Building2 },
  { id: 'investor', label: 'Investor & Stakeholder Reporting', icon: BarChart3 },
  { id: 'internal', label: 'Internal Sustainability Targets', icon: Target },
  { id: 'all', label: 'All of the above', icon: CheckCircle },
];

const variants = {
  enter: (dir: Direction) => ({ x: dir * 40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: Direction) => ({ x: dir * -40, opacity: 0 }),
};

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<Direction>(1);
  const [goal, setGoal] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [empCount, setEmpCount] = useState('');
  const [country, setCountry] = useState('');
  const { theme, toggleTheme } = useTheme();

  function goNext() {
    setDirection(1);
    setStep((s) => s + 1);
  }

  function handleStep1(e: React.FormEvent) { e.preventDefault(); goNext(); }
  function handleStep2(e: React.FormEvent) { e.preventDefault(); goNext(); }
  function handleStep3(e: React.FormEvent) { e.preventDefault(); }

  const selectClass = "flex h-10 w-full rounded-lg border border-input bg-input px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 appearance-none";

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

      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${s === step ? 'w-6 bg-primary' : s < step ? 'w-2 bg-primary/50' : 'w-2 bg-border'}`}
              />
            ))}
          </div>

          <div className="overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {step === 1 && (
                <motion.div key="step1" custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: 'easeOut' }}>
                  <div className="bg-card rounded-xl shadow-sm border border-border p-8">
                    <h1 className="text-2xl font-semibold text-card-foreground font-sans mb-1">Create your account</h1>
                    <p className="text-muted-foreground text-sm mb-6">Step 1 of 3: Account details</p>
                    <form onSubmit={handleStep1} className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="reg-name" className="text-sm font-medium text-foreground">Full name</label>
                        <Input id="reg-name" placeholder="Jane Smith" value={name} onChange={(e) => setName(e.target.value)} required />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="reg-email" className="text-sm font-medium text-foreground">Work email</label>
                        <Input id="reg-email" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="reg-password" className="text-sm font-medium text-foreground">Password</label>
                        <Input id="reg-password" type="password" placeholder="Min. 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
                      </div>
                      <Button type="submit" className="w-full" size="lg">Create account</Button>
                    </form>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: 'easeOut' }}>
                  <div className="bg-card rounded-xl shadow-sm border border-border p-8">
                    <h1 className="text-2xl font-semibold text-card-foreground font-sans mb-1">Your company</h1>
                    <p className="text-muted-foreground text-sm mb-6">Step 2 of 3: Organisation info</p>
                    <form onSubmit={handleStep2} className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="reg-company" className="text-sm font-medium text-foreground">Company name</label>
                        <Input id="reg-company" placeholder="Boreal" value={company} onChange={(e) => setCompany(e.target.value)} required />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="reg-industry" className="text-sm font-medium text-foreground">Industry</label>
                        <select id="reg-industry" className={selectClass} value={industry} onChange={(e) => setIndustry(e.target.value)} required>
                          <option value="">Select industry</option>
                          {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="reg-employees" className="text-sm font-medium text-foreground">Employees</label>
                        <select id="reg-employees" className={selectClass} value={empCount} onChange={(e) => setEmpCount(e.target.value)} required>
                          <option value="">Select range</option>
                          {EMP_COUNTS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="reg-country" className="text-sm font-medium text-foreground">Country</label>
                        <select id="reg-country" className={selectClass} value={country} onChange={(e) => setCountry(e.target.value)} required>
                          <option value="">Select country</option>
                          {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <Button type="submit" className="w-full" size="lg">Continue</Button>
                    </form>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: 'easeOut' }}>
                  <div className="bg-card rounded-xl shadow-sm border border-border p-8">
                    <h1 className="text-2xl font-semibold text-card-foreground font-sans mb-1">Your primary goal</h1>
                    <p className="text-muted-foreground text-sm mb-6">Step 3 of 3: What brings you here?</p>
                    <form onSubmit={handleStep3} className="space-y-3">
                      {/* WCAG SC 4.1.2 + SC 2.1.1: radiogroup with roving tabindex and Arrow key navigation */}
                      <div
                        role="radiogroup"
                        aria-label="Primary goal"
                        className="space-y-3"
                        onKeyDown={(e) => {
                          const ids = GOALS.map((g) => g.id);
                          const radios = Array.from(e.currentTarget.querySelectorAll('[role="radio"]'));
                          const focusedIdx = radios.indexOf(document.activeElement as Element);
                          const currentIdx = focusedIdx >= 0 ? focusedIdx : (goal ? ids.indexOf(goal) : 0);
                          let nextIdx = currentIdx;
                          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                            e.preventDefault();
                            nextIdx = (currentIdx + 1) % ids.length;
                          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                            e.preventDefault();
                            nextIdx = (currentIdx - 1 + ids.length) % ids.length;
                          } else {
                            return;
                          }
                          setGoal(ids[nextIdx]!);
                          (e.currentTarget.querySelectorAll('[role="radio"]')[nextIdx] as HTMLElement)?.focus();
                        }}
                      >
                      {GOALS.map(({ id, label, icon: Icon }, index) => (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={goal === id}
                          tabIndex={goal ? (goal === id ? 0 : -1) : (index === 0 ? 0 : -1)}
                          onClick={() => setGoal(id)}
                          className={`w-full flex items-center gap-3 p-3.5 rounded-lg border text-left transition-all duration-150 ${goal === id ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-background text-foreground hover:border-primary/50'}`}
                        >
                          <Icon className={`h-5 w-5 shrink-0 ${goal === id ? 'text-primary' : 'text-muted-foreground'}`} />
                          <span className="text-sm font-medium">{label}</span>
                        </button>
                      ))}
                      </div>
                      <div className="pt-2">
                        <Button type="submit" className="w-full" size="lg" disabled={!goal}>
                          Start your free audit →
                        </Button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Already have an account?{' '}
            <Link href="/login/" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
