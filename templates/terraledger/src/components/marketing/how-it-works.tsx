'use client';

import { PlugZap, FlaskConical, FileOutput } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { MotionDiv } from '@/lib/motion';
import { TimelineStep } from './timeline-step';
import { usePathDraw } from '@/lib/gsap-toolkit';
import { SITE_CONFIG } from '@/config/site';

interface Step {
  number: number;
  icon: LucideIcon;
  title: string;
  desc: string;
}

const STEPS: Step[] = [
  {
    number: 1,
    icon: PlugZap,
    title: 'Connect',
    desc: 'Connect your ERP, utility bills, and fleet data via API or CSV upload in minutes.',
  },
  {
    number: 2,
    icon: FlaskConical,
    title: 'Calculate',
    desc: `${SITE_CONFIG.name} applies GHG Protocol methodology automatically across all emission sources.`,
  },
  {
    number: 3,
    icon: FileOutput,
    title: 'Report',
    desc: 'Generate CSRD-ready PDF reports with one click, audit trail included.',
  },
];

export function HowItWorks() {
  const leafSvgRef = usePathDraw({ duration: 2, ease: 'power2.inOut' });

  return (
    <section className="relative section-green" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)', overflowX: 'clip' }}>

      {/* Data Lineage Network SVG — animated logic flow */}
      <svg
        ref={leafSvgRef}
        className="absolute -right-20 top-20 h-[500px] w-[500px] text-primary/15 pointer-events-none hidden lg:block lg:right-[5%] lg:top-[5%] lg:h-[700px] lg:w-[700px]"
        viewBox="0 0 500 500"
        fill="none"
        aria-hidden="true"
      >
        {/* Core Calculation Node */}
        <circle cx="350" cy="250" r="50" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="350" cy="250" r="38" stroke="currentColor" strokeWidth="1" />
        <circle cx="350" cy="250" r="15" fill="currentColor" opacity="0.4" />
        
        {/* Input Nodes & Data Paths */}
        <path d="M50 100 L150 100 L250 230 L300 240" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="100" r="6" fill="currentColor" />
        <rect x="30" y="80" width="40" height="40" stroke="currentColor" strokeWidth="1" rx="6" />
        <text x="35" y="105" fontSize="14" fill="currentColor" fontWeight="600" opacity="0.8" fontFamily="monospace">API</text>
        
        <path d="M50 250 L150 250 L300 250" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="50" cy="250" r="8" fill="currentColor" opacity="0.8" />
        <rect x="30" y="230" width="40" height="40" stroke="currentColor" strokeWidth="1" rx="6" />
        <text x="35" y="255" fontSize="14" fill="currentColor" fontWeight="600" opacity="0.8" fontFamily="monospace">ERP</text>

        <path d="M50 400 L150 400 L250 270 L300 260" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="400" r="6" fill="currentColor" />
        <rect x="30" y="380" width="40" height="40" stroke="currentColor" strokeWidth="1" rx="6" />
        <text x="35" y="405" fontSize="14" fill="currentColor" fontWeight="600" opacity="0.8" fontFamily="monospace">CSV</text>

        {/* Output Paths & Nodes (Reports/Ledger) */}
        <path d="M400 250 L460 250" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="460" y="235" width="30" height="30" stroke="currentColor" strokeWidth="1.5" rx="4" />
        <text x="495" y="255" fontSize="12" fill="currentColor" opacity="0.7" fontFamily="monospace">LGR</text>
        
        <path d="M385 210 L460 150" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="475" cy="135" r="15" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3"/>

        <path d="M385 290 L460 350" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="475" cy="365" r="15" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3"/>

        {/* Circuit trace connections */}
        <path d="M150 100 L150 400" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
        <path d="M460 150 L460 350" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
          style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}
        >
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            From raw data to board-ready report{' '}
            <span className="text-primary">in minutes</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
            Three steps. Zero spreadsheets. Full regulatory coverage.
          </p>
        </MotionDiv>

        {/* Vertical timeline */}
        <div className="relative mx-auto max-w-3xl">
          {/* Connecting line */}
          <div
            className="absolute left-6 top-0 bottom-0 w-px lg:left-1/2 lg:-translate-x-px"
            style={{
              background: 'linear-gradient(to bottom, color-mix(in srgb, var(--scope-1) 20%, transparent), color-mix(in srgb, var(--scope-1) 60%, transparent))',
            }}
          />

          <div className="flex flex-col gap-16">
            {STEPS.map((step, i) => (
              <TimelineStep
                key={step.number}
                number={step.number}
                icon={step.icon}
                title={step.title}
                desc={step.desc}
                index={i}
                side={i % 2 === 0 ? 'left' : 'right'}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
