/**
 * RSC Flat-Page Workaround
 * 
 * Next.js static export generates RSC payload files in nested directories:
 *   out/contact/__next.contact/__PAGE__.txt
 * 
 * But the browser prefetch requests them as flat filenames:
 *   /contact/__next.contact.__PAGE__.txt
 * 
 * This script copies the nested __PAGE__.txt files to flat equivalents
 * in the parent directory so static servers can serve them correctly.
 */

const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(process.cwd(), 'out');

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
  if (path.basename(filePath) !== '__PAGE__.txt') return;

  const segmentDir = path.dirname(filePath);          // e.g. out/contact/__next.contact
  const parentDir  = path.dirname(segmentDir);        // e.g. out/contact
  const segmentName = path.basename(segmentDir);      // e.g. __next.contact
  const flatName   = `${segmentName}.__PAGE__.txt`;   // e.g. __next.contact.__PAGE__.txt
  const dest       = path.join(parentDir, flatName);

  if (!fs.existsSync(dest)) {
    fs.copyFileSync(filePath, dest);
    count++;
  }
});

console.log(`rsc-flat-pages: ${count} flat RSC __PAGE__ files created.`);
