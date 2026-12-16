"use client";

import { useEffect, useState } from "react";
import { useMotionSafe } from "@/lib/motion";
import { TextScramble } from "@/components/ui/text-scramble";
import { COMPANIES } from "./social-proof-data";

export function SocialProofSection() {
  const motionSafe = useMotionSafe();
  // Defer motion-driven className changes until after mount so SSR and the
  // first client render agree on the className string (React #418 guard).
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);
  const motionActive = mounted && motionSafe;

  return (
    <section className="border-y border-border py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-10 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          <TextScramble charset="numbers" speed={25}>Trusted by finance teams at</TextScramble>
        </p>
      </div>
      <div
        className="overflow-hidden"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        }}
      >
        <div className={`flex w-max gap-6 ${motionActive ? "animate-[scroll_30s_linear_infinite]" : ""}`}>
          {[...Array(4)].map((_, setIdx) => (
            <div key={setIdx} className="flex shrink-0 items-center gap-6">
              {COMPANIES.map((company) => (
                <div
                  key={company.name}
                  className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/60 px-5 py-2.5"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: company.color, boxShadow: `0 0 6px ${company.color}` }}
                  />
                  <span className="text-sm font-semibold text-foreground/70 whitespace-nowrap">
                    {company.name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
