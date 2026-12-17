"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

interface SkillRing {
  name: string;
  level: number;
  color: string;
}

const SKILLS: SkillRing[] = [
  { name: "Python",           level: 72, color: "var(--brand-teal)" },
  { name: "Data Analysis",    level: 58, color: "var(--viz-indigo)" },
  { name: "Leadership",       level: 85, color: "var(--viz-green-bright)" },
  { name: "Cloud Arch.",      level: 41, color: "var(--viz-magenta)" },
];

const R = 28;           // ring radius
const C = 2 * Math.PI * R;  // full circumference

interface SingleRingProps {
  skill: SkillRing;
  index: number;
}

function SingleRing({ skill, index }: SingleRingProps) {
  const ringId = `skill-ring-${index}`;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: 72, height: 72 }}>
        <svg
          viewBox="0 0 72 72"
          className="w-full h-full -rotate-90"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx={36}
            cy={36}
            r={R}
            fill="none"
            stroke="var(--border-default)"
            strokeWidth={5}
          />
          {/* Progress arc */}
          <circle
            id={ringId}
            cx={36}
            cy={36}
            r={R}
            fill="none"
            stroke={skill.color}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C}
            style={{ transition: "none" }}
          />
        </svg>
        {/* Percentage label */}
        <span
          className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-(--text-primary)"
          aria-label={`${skill.level}%`}
        >
          <span className="ring-pct" data-target={skill.level}>0</span>%
        </span>
      </div>
      <p className="text-[11px] text-(--text-secondary) font-medium text-center leading-tight w-16">
        {skill.name}
      </p>
    </div>
  );
}

/**
 * SVG donut-ring skill progress display for the EdTech hero.
 * Rings animate from 0 to target percentage on mount using GSAP.
 * Percentage counters count up in sync. Respects prefers-reduced-motion.
 */
export function HeroSkillRings() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const arcs = containerRef.current?.querySelectorAll<SVGCircleElement>("circle[id^='skill-ring']");
      const labels = containerRef.current?.querySelectorAll<HTMLSpanElement>(".ring-pct");

      if (prefersReduced) {
        arcs?.forEach((arc, i) => {
          const skill = SKILLS[i];
          if (!skill) return;
          const offset = C * (1 - skill.level / 100);
          arc.style.strokeDashoffset = String(offset);
        });
        labels?.forEach((lbl, i) => {
          lbl.textContent = String(SKILLS[i]?.level ?? 0);
        });
        return;
      }

      arcs?.forEach((arc, i) => {
        const skill = SKILLS[i];
        if (!skill) return;
        const targetOffset = C * (1 - skill.level / 100);
        gsap.to(arc, {
          strokeDashoffset: targetOffset,
          duration: 1.2,
          delay: 0.4 + i * 0.15,
          ease: "power2.out",
        });
      });

      labels?.forEach((lbl, i) => {
        const skill = SKILLS[i];
        if (!skill) return;
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: skill.level,
          duration: 1.2,
          delay: 0.4 + i * 0.15,
          ease: "power2.out",
          onUpdate() {
            lbl.textContent = String(Math.round(proxy.val));
          },
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="flex items-start justify-center gap-4 sm:gap-6 py-4"
      role="img"
      aria-label="Team skill proficiency levels"
    >
      {SKILLS.map((skill, i) => (
        <SingleRing key={skill.name} skill={skill} index={i} />
      ))}
    </div>
  );
}
