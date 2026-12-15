"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const ENVIRONMENTS = [
  {
    id: "production",
    label: "Production",
    color: "bg-[var(--status-error)]",
    textColor: "text-[var(--status-error)]",
    dotColor: "bg-[var(--status-error)]",
  },
  {
    id: "staging",
    label: "Staging",
    color: "bg-[var(--status-warning)]",
    textColor: "text-[var(--status-warning)]",
    dotColor: "bg-[var(--status-warning)]",
  },
  {
    id: "development",
    label: "Development",
    color: "bg-[var(--status-success)]",
    textColor: "text-[var(--status-success)]",
    dotColor: "bg-[var(--status-success)]",
  },
] as const;

type EnvId = (typeof ENVIRONMENTS)[number]["id"];

export function EnvBanner() {
  const [active, setActive] = useState<EnvId>("production");
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const env = ENVIRONMENTS.find((e) => e.id === active)!;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="relative flex min-h-11 items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 text-xs">
      <div className="flex items-center gap-2">
        <span className={cn("h-1.5 w-1.5 rounded-full", env.dotColor)} />
        <span className={cn("font-mono font-medium uppercase tracking-wider", env.textColor)}>{env.label}</span>
        <span className="text-[var(--text-tertiary)]">·</span>
        <span className="font-mono text-[var(--text-tertiary)]">api-gateway v2.4.1</span>
      </div>

      {/* Environment switcher */}
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={`Switch environment, current: ${env.label}`}
          className="flex min-h-11 items-center gap-1 rounded px-3 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
        >
          Switch
          <ChevronDown aria-hidden="true" className="h-3 w-3" />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
            <div
              aria-label="Environment options"
              className="absolute right-0 top-12 z-50 w-44 rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1 shadow-xl"
            >
              {ENVIRONMENTS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={active === e.id}
                  onClick={() => {
                    setActive(e.id);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-2 px-3 text-xs transition-colors hover:bg-[var(--hover-bg)] focus-visible:bg-[var(--hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)]",
                    active === e.id ? e.textColor : "text-[var(--text-secondary)]",
                  )}
                >
                  <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", e.dotColor)} />
                  <span className="font-mono">{e.label}</span>
                  {active === e.id && <Check aria-hidden="true" className="ml-auto h-3 w-3" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
