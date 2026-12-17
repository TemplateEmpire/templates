import { spawnSync } from 'node:child_process';

function runNpm(args) {
  const command = process.platform === 'win32' ? 'cmd.exe' : 'npm';
  const commandArgs = process.platform === 'win32'
    ? ['/d', '/s', '/c', `npm ${args.join(' ')}`]
    : args;

  const result = spawnSync(command, commandArgs, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  };
}

function parseJson(jsonText, fallback) {
  try {
    return JSON.parse(jsonText);
  } catch {
    return fallback;
  }
}

function parseJsonFromResult(result, fallback) {
  if (result.stdout.trim()) {
    return parseJson(result.stdout, fallback);
  }
  if (result.stderr.trim().startsWith('{')) {
    return parseJson(result.stderr, fallback);
  }
  return fallback;
}

function printSection(title) {
  console.log(`\n=== ${title} ===`);
}

let hasFailure = false;

printSection('Audit (Production Dependencies)');
const prodAudit = runNpm([
  'audit',
  '--package-lock-only',
  '--omit=dev',
  '--audit-level=moderate',
  '--json',
]);
const prodAuditData = parseJsonFromResult(prodAudit, { metadata: { vulnerabilities: { total: -1 } } });
const prodVulnTotal = prodAuditData?.metadata?.vulnerabilities?.total ?? -1;
console.log(`production vulnerabilities: ${prodVulnTotal}`);
if (prodAudit.stderr.trim()) {
  console.log(prodAudit.stderr.trim());
}

printSection('Audit (All Dependencies)');
const allAudit = runNpm([
  'audit',
  '--package-lock-only',
  '--audit-level=moderate',
  '--json',
]);
const allAuditData = parseJsonFromResult(allAudit, { metadata: { vulnerabilities: { total: -1 } } });
const allVulnSummary = allAuditData?.metadata?.vulnerabilities ?? {};
const allVulnTotal = allVulnSummary.total ?? -1;
const allHigh = Number(allVulnSummary.high ?? 0);
const allCritical = Number(allVulnSummary.critical ?? 0);
const allHighOrCritical = allHigh + allCritical;
console.log(`all-dependency vulnerabilities: ${allVulnTotal}`);
console.log(`all-dependency high/critical: ${allHighOrCritical} (high=${allHigh}, critical=${allCritical})`);
if (allAudit.stderr.trim()) {
  console.log(allAudit.stderr.trim());
}

printSection('Outdated Dependencies');
const outdated = runNpm(['outdated', '--json']);
const outdatedData = parseJsonFromResult(outdated, {});
const outdatedEntries = outdatedData && typeof outdatedData === 'object'
  ? Object.entries(outdatedData)
  : [];

if (outdatedEntries.length === 0) {
  console.log('outdated packages: none');
} else {
  console.log(`outdated packages: ${outdatedEntries.length}`);
  for (const [pkg, details] of outdatedEntries) {
    const current = typeof details === 'object' && details ? details.current : 'unknown';
    const wanted = typeof details === 'object' && details ? details.wanted : 'unknown';
    const latest = typeof details === 'object' && details ? details.latest : 'unknown';
    console.log(`- ${pkg}: current=${current}, wanted=${wanted}, latest=${latest}`);
  }
}

if (prodVulnTotal > 0 || allHighOrCritical > 0) {
  hasFailure = true;
  printSection('Result');
  console.error('FAIL: production or high/critical vulnerability findings detected. Resolve before release.');
} else {
  printSection('Result');
  console.log('PASS: no production vulnerabilities or high/critical dependency vulnerabilities detected.');
  if (allVulnTotal > 0) {
    console.warn('WARN: moderate/low vulnerabilities remain in dependencies (typically dev-tooling). Review and patch during maintenance windows.');
  }
}

process.exit(hasFailure ? 1 : 0);
