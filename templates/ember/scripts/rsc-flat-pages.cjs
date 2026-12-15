#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * RSC Flat-Page Workaround
 *
 * Next.js static export generates RSC payload files in nested directories:
 *   out/features/__next.features/__PAGE__.txt           (simple route)
 *   out/blog/how-we-built-forma/__next.blog/$d$slug/__PAGE__.txt  (dynamic __PAGE__)
 *   out/blog/how-we-built-forma/__next.blog/$d$slug.txt           (dynamic segment data)
 *
 * But the browser prefetch requests them as flat dot-separated filenames:
 *   /features/__next.features.__PAGE__.txt
 *   /blog/how-we-built-forma/__next.blog.$d$slug.__PAGE__.txt
 *   /blog/how-we-built-forma/__next.blog.$d$slug.txt
 *
 * This script walks the out/ tree, finds ANY .txt file nested inside a
 * __next.* subdirectory, determines the page root (directory containing
 * index.html), then creates a flat copy by replacing all path separators
 * with dots:
 *   {page-root}/__next.seg1.seg2.__PAGE__.txt
 *   {page-root}/__next.seg1.seg2.txt
 *
 * Runs automatically after `next build` via the package.json build script.
 */
const fs = require("fs");
const path = require("path");

const OUT_DIR = path.join(process.cwd(), "out");

function findPageRoot(filePath) {
  let dir = path.dirname(filePath);
  while (dir !== OUT_DIR && dir !== path.dirname(OUT_DIR)) {
    if (fs.existsSync(path.join(dir, "index.html"))) return dir;
    dir = path.dirname(dir);
  }
  return null;
}

function walkDir(dir, callback) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full, callback);
    } else {
      callback(full);
    }
  }
}

let count = 0;

walkDir(OUT_DIR, (filePath) => {
  if (!filePath.endsWith(".txt")) return;

  const pageRoot = findPageRoot(filePath);
  if (!pageRoot) return;

  // Get path relative to page root (e.g. __next.blog\$d$slug\__PAGE__.txt)
  const rel = path.relative(pageRoot, filePath);
  // Skip files that are already directly in the page root (no separator = already flat)
  if (!rel.includes(path.sep)) return;

  // Replace all path separators with dots to produce flat filename
  // __next.blog\$d$slug\__PAGE__.txt → __next.blog.$d$slug.__PAGE__.txt
  // __next.blog\$d$slug.txt          → __next.blog.$d$slug.txt
  const flatName = rel.split(path.sep).join(".");
  const dest = path.join(pageRoot, flatName);

  if (!fs.existsSync(dest)) {
    fs.copyFileSync(filePath, dest);
    count++;
  }
});

console.log(`rsc-flat-pages: ${count} flat RSC files created.`);
