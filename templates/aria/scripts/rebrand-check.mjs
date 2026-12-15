#!/usr/bin/env node
/**
 * rebrand-check — grep the source tree for hardcoded occurrences of the
 * kit's original brand name (`Aria`). Helps developers catch strings the
 * CSS-token + SITE_CONFIG cascade can't reach: model labels, status copy,
 * dashboard demo data, etc.
 *
 * Usage:
 *   pnpm rebrand-check
 *
 * Exits 0 when every match lives in an allowlisted file (where the
 * original brand name is the documented source of truth). Exits 1 with
 * a per-file count when unexpected matches remain — those are the places
 * a developer needs to edit by hand.
 *
 * The brand name to search for can be overridden via the env var
 * REBRAND_CHECK_NAME, useful if a developer has already partially renamed
 * the kit and wants to verify their new brand isn't leaking either:
 *
 *   pnpm rebrand-check                                    # default: Aria
 *   REBRAND_CHECK_NAME=YourBrand pnpm rebrand-check       # check your name
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/* fileURLToPath handles Windows + POSIX URLs correctly. The previous
 * `pathname.replace(/^\//, "")` approach worked on Windows
 * (/Z:/path → Z:/path) but stripped the leading slash on POSIX
 * (/home/user/repo → home/user/repo, broken). */
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "src");
const BRAND = process.env.REBRAND_CHECK_NAME || "Aria";

/* Files where the original brand name is intentionally retained.
 *
 *   site-config.ts — source of truth; the developer renames the brand here
 *
 * Add a path here only when the original name is the documented value
 * (e.g. fixture data, snapshot files), not when you forgot to rename.
 * Both forward-slash and back-slash forms are accepted. */
const ALLOWLIST = new Set([
  "src/lib/site-config.ts",
  "src\\lib\\site-config.ts",
]);

function isAllowed(rel) {
  return ALLOWLIST.has(rel) || ALLOWLIST.has(rel.replace(/\\/g, "/"));
}

/* Escape regex metacharacters so REBRAND_CHECK_NAME values containing
 * `.`, `+`, `(`, `\`, etc. don't throw or match unintendedly. */
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry === "node_modules" || entry === ".next" || entry === "out") continue;
      yield* walk(full);
    } else if (/\.(tsx?|jsx?|css|md|mdx|json)$/.test(entry)) {
      yield full;
    }
  }
}

const pattern = new RegExp(`\\b${escapeRegExp(BRAND)}\\b`);
const hits = new Map(); // file → match count

for (const file of walk(SRC)) {
  const rel = relative(ROOT, file);
  if (isAllowed(rel)) continue;
  let content;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  const lines = content.split("\n");
  let count = 0;
  for (const line of lines) {
    if (pattern.test(line)) count++;
  }
  if (count > 0) hits.set(rel, count);
}

if (hits.size === 0) {
  console.log(`✓ No hardcoded "${BRAND}" matches in src/ outside the allowlist.`);
  process.exit(0);
}

console.log(`✗ Found "${BRAND}" in ${hits.size} file(s) outside the allowlist:\n`);
const sorted = [...hits.entries()].sort((a, b) => b[1] - a[1]);
for (const [file, count] of sorted) {
  console.log(`  ${count.toString().padStart(3)} × ${file}`);
}
console.log(`\nReplace each with \`SITE_CONFIG.name\` (preferred) or your new brand`);
console.log(`string. Add intentional retentions to the ALLOWLIST in this script.`);
process.exit(1);
