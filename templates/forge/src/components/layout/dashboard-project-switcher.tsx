"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Plus, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

const PROJECTS = ["my-project", "api-gateway", "analytics-service"];

export function DashboardProjectSwitcher() {
  const router = useRouter();
  const [projectOpen, setProjectOpen] = useState(false);
  const [activeProject, setActiveProject] = useState("my-project");
  const [focusedProjectIdx, setFocusedProjectIdx] = useState(0);
  const projectMenuRef = useRef<HTMLDivElement>(null);
  const projectTriggerRef = useRef<HTMLButtonElement>(null);
  const projectItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const newProjectRef = useRef<HTMLButtonElement>(null);
  const menuItemCount = PROJECTS.length + 1;

  useEffect(() => {
    if (!projectOpen) return;
    function onPointerDown(e: PointerEvent) {
      if (
        projectMenuRef.current &&
        !projectMenuRef.current.contains(e.target as Node) &&
        projectTriggerRef.current &&
        !projectTriggerRef.current.contains(e.target as Node)
      ) {
        setProjectOpen(false);
        projectTriggerRef.current?.focus();
      }
    }
    function onKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        setProjectOpen(false);
        projectTriggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [projectOpen]);

  useEffect(() => {
    if (!projectOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: reset focus index when menu opens
    setFocusedProjectIdx(0);
    const id = window.requestAnimationFrame(() => {
      projectItemRefs.current[0]?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [projectOpen]);

  function focusMenuItem(idx: number): void {
    if (idx < PROJECTS.length) {
      projectItemRefs.current[idx]?.focus();
    } else {
      newProjectRef.current?.focus();
    }
  }

  function openCreateProject(): void {
    setProjectOpen(false);
    router.push("/dashboard/empty/#create-project");
  }

  function handleProjectKeyDown(e: KeyboardEvent<HTMLDivElement>): void {
    const last = menuItemCount - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = focusedProjectIdx >= last ? 0 : focusedProjectIdx + 1;
      setFocusedProjectIdx(next);
      focusMenuItem(next);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = focusedProjectIdx <= 0 ? last : focusedProjectIdx - 1;
      setFocusedProjectIdx(next);
      focusMenuItem(next);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusedProjectIdx(0);
      focusMenuItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusedProjectIdx(last);
      focusMenuItem(last);
    }
  }

  return (
    <div className="relative flex-1">
      <button
        ref={projectTriggerRef}
        type="button"
        onClick={() => setProjectOpen((o) => !o)}
        aria-expanded={projectOpen}
        aria-haspopup="menu"
        className="flex w-full items-center justify-between rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-left text-sm transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Terminal aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
          <span className="truncate text-[var(--text-primary)]">{activeProject}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)] transition-transform", projectOpen && "rotate-180")}
        />
      </button>

      {projectOpen && (
        <div
          ref={projectMenuRef}
          role="menu"
          tabIndex={-1}
          aria-label="Switch project"
          onKeyDown={handleProjectKeyDown}
          className="absolute left-0 top-full z-50 mt-1 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1 shadow-lg"
        >
          {PROJECTS.map((project, idx) => (
            <button
              key={project}
              ref={(el) => {
                projectItemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={activeProject === project}
              tabIndex={focusedProjectIdx === idx ? 0 : -1}
              onClick={() => {
                setActiveProject(project);
                setProjectOpen(false);
                projectTriggerRef.current?.focus();
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-bg)] focus-visible:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
            >
              {activeProject === project ? (
                <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
              ) : (
                <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{project}</span>
            </button>
          ))}
          <div className="mx-2 my-1 border-t border-[var(--border-primary)]" />
          <button
            ref={newProjectRef}
            type="button"
            role="menuitem"
            tabIndex={focusedProjectIdx === PROJECTS.length ? 0 : -1}
            onClick={openCreateProject}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-bg)] focus-visible:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
          >
            <Plus aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            New project
          </button>
        </div>
      )}
    </div>
  );
}
