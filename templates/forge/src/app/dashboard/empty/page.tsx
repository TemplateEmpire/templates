"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, GitBranch, Inbox, Plus, Terminal } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger, heroSlideUp } from "@/lib/animations/smooth";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

type SetupMode = "create" | "import";

const CREATE_PROJECT_HASH = "#create-project";
const IMPORT_PROJECT_HASH = "#import-project";

function setupModeFromHash(hash: string): SetupMode | null {
  if (hash === CREATE_PROJECT_HASH) return "create";
  if (hash === IMPORT_PROJECT_HASH) return "import";
  return null;
}

function replaceHash(hash: string | null): void {
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", `${pathname}${search}${hash ?? ""}`);
}

function focusSetupField(mode: SetupMode): void {
  window.requestAnimationFrame(() => {
    const fieldId = mode === "import" ? "repo-url" : "project-name";
    document.getElementById(fieldId)?.focus();
  });
}

export default function ProjectsPage() {
  const [mode, setMode] = useState<SetupMode>("create");
  const [showSetup, setShowSetup] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [region, setRegion] = useState("Auto");
  const [repoUrl, setRepoUrl] = useState("");
  const [createdProject, setCreatedProject] = useState<string | null>(null);

  function startSetup(nextMode: SetupMode) {
    setMode(nextMode);
    setShowSetup(true);
    setCreatedProject(null);
    replaceHash(nextMode === "create" ? CREATE_PROJECT_HASH : IMPORT_PROJECT_HASH);
    focusSetupField(nextMode);
  }

  function closeSetup() {
    setShowSetup(false);
    if (setupModeFromHash(window.location.hash)) {
      replaceHash(null);
    }
  }

  function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fallbackName =
      mode === "create"
        ? "api-gateway"
        : repoUrl
            .split("/")
            .filter(Boolean)
            .at(-1)
            ?.replace(/\.git$/, "") || "imported-project";
    const name = projectName.trim() || fallbackName;
    setCreatedProject(name);
    setProjectName("");
    setRepoUrl("");
    setShowSetup(false);
    if (setupModeFromHash(window.location.hash)) {
      replaceHash(null);
    }
  }

  useEffect(() => {
    function openSetupFromHash() {
      const nextMode = setupModeFromHash(window.location.hash);
      if (!nextMode) return;
      setMode(nextMode);
      setShowSetup(true);
      setCreatedProject(null);
      focusSetupField(nextMode);
    }

    openSetupFromHash();
    window.addEventListener("hashchange", openSetupFromHash);
    return () => window.removeEventListener("hashchange", openSetupFromHash);
  }, []);

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible">
      <MotionDiv variants={heroSlideUp}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Projects</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Manage your {SITE_CONFIG.name} projects and deployments.</p>
      </MotionDiv>

      {createdProject && (
        <MotionDiv
          variants={smoothFadeUp}
          role="status"
          aria-live="polite"
          className="mt-6 flex items-start gap-3 rounded-lg border border-[var(--status-success)]/30 bg-[var(--status-success)]/5 p-4"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" />
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">{createdProject} is ready.</p>
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">Continue with the next step or invite a teammate to get started.</p>
          </div>
        </MotionDiv>
      )}

      <MotionDiv variants={smoothFadeUp} className="mt-12 flex flex-col items-center justify-center text-center">
        <div className="w-full max-w-xl rounded-xl border border-dashed border-[var(--border-primary)] bg-[var(--bg-surface)] p-8 sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--hover-bg)]">
            <Inbox className="h-6 w-6 text-[var(--text-tertiary)]" />
          </div>
          <h2 className="mt-4 text-base font-medium text-[var(--text-primary)]">No projects yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-tertiary)]">
            This page demonstrates the first-run project state. Create a new project or import one from Git to preview the onboarding
            controls.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => startSetup("create")}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              <Plus className="h-4 w-4" />
              New project
            </button>
            <button
              type="button"
              onClick={() => startSetup("import")}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-primary)] px-4 py-2.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)]"
            >
              <GitBranch className="h-4 w-4" />
              Import project
            </button>
          </div>
        </div>
      </MotionDiv>

      {showSetup && (
        <MotionDiv
          id={mode === "create" ? "create-project" : "import-project"}
          variants={smoothFadeUp}
          className="mx-auto mt-6 max-w-xl rounded-lg border border-[var(--brand-accent)]/30 bg-[var(--bg-surface)] p-4"
        >
          <form onSubmit={submitProject} className="space-y-4 text-left">
            <div>
              <h2 className="text-sm font-medium text-[var(--text-primary)]">{mode === "create" ? "Create project" : "Import from Git"}</h2>
              <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                {mode === "create"
                  ? "Name the workspace and choose the routing region for the first deploy."
                  : "Connect a repository URL and Forge will prepare the import preview."}
              </p>
            </div>

            <div>
              <label htmlFor="project-name" className="text-xs font-medium text-[var(--text-secondary)]">
                Project name
              </label>
              <input
                id="project-name"
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                placeholder={mode === "create" ? "api-gateway" : "Imported project name"}
                className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>

            {mode === "import" && (
              <div>
                <label htmlFor="repo-url" className="text-xs font-medium text-[var(--text-secondary)]">
                  Repository URL
                </label>
                <input
                  id="repo-url"
                  value={repoUrl}
                  onChange={(event) => setRepoUrl(event.target.value)}
                  placeholder="https://github.com/northbeam/api-gateway"
                  className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="project-region" className="text-xs font-medium text-[var(--text-secondary)]">
                Region
              </label>
              <select
                id="project-region"
                value={region}
                onChange={(event) => setRegion(event.target.value)}
                className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              >
                {["Auto", "US East", "EU West", "AP Southeast"].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={closeSetup}
                className="min-h-10 rounded-md border border-[var(--border-primary)] px-4 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-10 rounded-md bg-[var(--brand-accent)] px-4 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
              >
                {mode === "create" ? "Create project" : "Import repository"}
              </button>
            </div>
          </form>
        </MotionDiv>
      )}

      <MotionDiv variants={smoothFadeUp} className="mt-12">
        <h2 className="text-sm font-medium text-[var(--text-primary)]">Quick Start</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Link
            href="/dashboard/cli-sdk/"
            className="flex items-start gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-hover)]"
          >
            <div className="rounded-md bg-[var(--hover-bg)] p-2">
              <Terminal className="h-4 w-4 text-[var(--brand-accent)]" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-[var(--text-primary)]">CLI Quickstart</h3>
              <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                Run <code className="text-[var(--brand-accent)]">npx {SITE_CONFIG.api.cliCommand} init</code> to scaffold a project in
                seconds.
              </p>
            </div>
          </Link>
          <Link
            href="/docs/"
            className="flex items-start gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-hover)]"
          >
            <div className="rounded-md bg-[var(--hover-bg)] p-2">
              <BookOpen className="h-4 w-4 text-[var(--brand-accent)]" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-[var(--text-primary)]">Read the Docs</h3>
              <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                Explore guides, API reference, and SDK examples for every language.
              </p>
            </div>
          </Link>
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}
