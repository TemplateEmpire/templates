/**
 * Build-time legal-page date helper.
 *
 * Returns a human-readable date for the LAST_UPDATED / LAST_REVIEWED line
 * at the top of legal templates (privacy, terms, accessibility,
 * cookie-policy, etc.). Tries to read the last commit date for a given
 * file via `git log`; if that fails (developer extracted ZIP with no git
 * history, sandboxed CI, etc.) falls back to the supplied default.
 *
 * Why derive from git: hardcoded dates silently rot — developers ship pages
 * that say "Last updated: March 1, 2025" two years after they last
 * touched the policy. Deriving from the file's last-modified commit
 * means the date moves only when the prose itself moves.
 *
 * Why fall back to a string: developers receive the kit as a ZIP. They may
 * import it into a fresh repo (no prior history yet) or commit it into
 * a monorepo where the file's first commit IS the kit import. In both
 * cases the helper still produces a sensible default so the page renders.
 *
 * Usage in a server component:
 *   import { legalDate } from "@/lib/legal-date";
 *   const LAST_UPDATED = legalDate("src/app/accessibility/page.tsx", "March 1, 2025");
 *
 * Notes:
 *   - The path argument MUST be repository-relative. Git pathspecs are
 *     repo-relative by design; an absolute path either errors or returns
 *     no output, which would silently force the fallback every time.
 *   - The format pipeline uses ISO from git (`%cI`) then formats in JS
 *     via Intl.DateTimeFormat — avoids non-portable strftime extensions
 *     like `%-d` that fail on Git-for-Windows builds.
 */

import { execFileSync } from "node:child_process";

const FORMATTER = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function legalDate(relativePath: string, fallback: string): string {
  // Runs at build time (server-component prerender during `next build`).
  // Wrap in try/catch — git may be off PATH, repo may not exist, file may
  // be untracked, etc. Any failure → fallback. `execFileSync` (no shell)
  // prevents the relativePath being interpreted as a shell expression.
  try {
    // Ask git for the committer date in ISO 8601 (e.g. 2026-03-01T12:34:56+00:00).
    // Pass the path repo-relative — git's pathspec is repo-rooted, not absolute.
    const iso = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", relativePath],
      { stdio: ["ignore", "pipe", "ignore"], encoding: "utf8", cwd: process.cwd() },
    ).trim();
    if (!iso) return fallback;
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return fallback;
    return FORMATTER.format(parsed);
  } catch {
    return fallback;
  }
}
