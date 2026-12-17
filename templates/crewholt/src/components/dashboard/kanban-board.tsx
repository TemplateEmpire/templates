"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { candidates } from "@/lib/mock-data";
import type { KanbanStage } from "@/lib/mock-data";

const STAGES: KanbanStage[] = [
  "applied",
  "screening",
  "interview",
  "offer",
  "hired",
];

const STAGE_LABELS: Record<KanbanStage, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
};

const STAGE_COLORS: Record<KanbanStage, React.ComponentProps<typeof Badge>["variant"]> = {
  applied: "default",
  screening: "indigo",
  interview: "pending",
  offer: "coral",
  hired: "active",
};

export function KanbanBoard() {
  const boardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!boardRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const cards = gsap.utils.toArray<HTMLElement>(".kanban-card");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 16, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.35,
          stagger: 0.04,
          ease: "power2.out",
        }
      );
    },
    { scope: boardRef }
  );

  return (
    <div
      ref={boardRef}
      className="flex gap-3 overflow-x-auto pb-4"
      role="region"
      aria-label="Recruitment kanban board"
    >
      {STAGES.map((stage) => {
        const cards = candidates.filter((c) => c.stage === stage);
        return (
          <div
            key={stage}
            className="kanban-col p-3 flex flex-col gap-2"
            aria-label={`${STAGE_LABELS[stage]}: ${cards.length} candidate${cards.length !== 1 ? "s" : ""}`}
          >
            {/* Column header */}
            <div className="flex items-center justify-between px-1 pb-1">
              <div className="flex items-center gap-1.5">
                <Badge variant={STAGE_COLORS[stage]}>
                  {STAGE_LABELS[stage]}
                </Badge>
              </div>
              <span className="text-xs text-(--text-tertiary) font-medium">
                {cards.length}
              </span>
            </div>

            {/* Cards */}
            <ul className="flex flex-col gap-2 min-h-[120px]">
              {cards.map((candidate) => (
                <li
                  key={candidate.id}
                  className="kanban-card panel p-3 hover:border-(--border-hover) hover:shadow-sm transition-all cursor-default"
                >
                  <div className="flex items-center gap-2">
                    <Avatar
                      name={candidate.name}
                      color="var(--viz-indigo)"
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-(--text-primary) truncate">
                        {candidate.name}
                      </p>
                      <p className="text-[10px] text-(--text-tertiary) truncate">
                        {candidate.role}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <Badge variant="default" className="text-[10px] py-0 px-1.5">
                      {candidate.source}
                    </Badge>
                    <Badge variant="default" className="text-[10px] py-0 px-1.5">
                      {candidate.location.split(",")[1]?.trim() ?? candidate.location}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
