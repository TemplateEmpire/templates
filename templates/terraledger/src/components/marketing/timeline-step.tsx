'use client';

import type { LucideIcon } from 'lucide-react';
import { MotionDiv } from '@/lib/motion';

interface TimelineStepProps {
  number: number;
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
  side: 'left' | 'right';
}

export function TimelineStep({
  number,
  icon: Icon,
  title,
  desc,
  index,
  side,
}: TimelineStepProps) {
  const isRight = side === 'right';

  return (
    <div className="relative grid grid-cols-[3rem_1fr] gap-4 lg:grid-cols-[1fr_3rem_1fr] lg:gap-8">
      {/* Desktop left content (visible only on lg) */}
      <div className={`hidden lg:flex ${isRight ? '' : 'justify-end'}`}>
        {!isRight && <StepContent icon={Icon} title={title} desc={desc} index={index} align="right" />}
      </div>

      {/* Badge on the line */}
      <div className="relative z-10 flex justify-center">
        <MotionDiv
          initial={{ scale: 0.5 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: index * 0.15 }}
          className="flex h-12 w-12 items-center justify-center rounded-2xl glass-card"
        >
          <span className="font-display text-sm font-bold text-primary">{number}</span>
        </MotionDiv>
      </div>

      {/* Desktop right content (visible only on lg) */}
      <div className={`hidden lg:flex ${isRight ? '' : 'justify-start'}`}>
        {isRight && <StepContent icon={Icon} title={title} desc={desc} index={index} align="left" />}
      </div>

      {/* Mobile content (visible below lg, spans the second column) */}
      <div className="lg:hidden col-start-2">
        <StepContent icon={Icon} title={title} desc={desc} index={index} align="left" />
      </div>
    </div>
  );
}

interface StepContentProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
  align: 'left' | 'right';
}

function StepContent({ icon: Icon, title, desc, index, align }: StepContentProps) {
  return (
    <MotionDiv
      initial={{ opacity: 0, x: align === 'right' ? 16 : -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.15 + 0.1 }}
      className={`max-w-sm ${align === 'right' ? 'text-right' : 'text-left'}`}
    >
      <div className={`flex items-center gap-3 mb-2 ${align === 'right' ? 'justify-end' : ''}`}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <h3 className="font-display text-xl font-bold">{title}</h3>
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
    </MotionDiv>
  );
}
