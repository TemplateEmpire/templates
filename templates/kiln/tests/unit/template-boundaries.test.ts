import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const marketplaceFiles = [
  'src/app/api/billing/checkout-marketplace/route.ts',
  'src/services/stripe-connect.service.ts',
  'src/lib/db/migrations/0005_connect_accounts.sql',
];

describe('the full-stack templates feature boundary', () => {
  it('keeps subscription Stripe billing but excludes marketplace Stripe Connect primitives', async () => {
    const { SITE_CONFIG } = await import('@/lib/site-config');

    expect(SITE_CONFIG.commerce.mode).toBe('subscription');

    for (const file of marketplaceFiles) {
      expect(existsSync(file), `${file} should not exist in the full-stack templates`).toBe(false);
    }

    const schema = readFileSync('src/lib/db/schema.ts', 'utf8');
    const billingValidator = readFileSync('src/validators/billing.schema.ts', 'utf8');
    const siteConfig = readFileSync('src/lib/site-config.ts', 'utf8');

    expect(schema).not.toContain('connectAccounts');
    expect(schema).not.toContain('connect_accounts');
    expect(billingValidator).not.toContain('marketplaceCheckoutSchema');
    expect(siteConfig).not.toContain("'marketplace'");
    expect(siteConfig).not.toContain('Stripe Connect');
  });

  it('excludes team, admin, and social notification surfaces from the full-stack templates source', () => {
    const emailTemplates = readFileSync('src/lib/email/index.ts', 'utf8');
    const faqSource = readFileSync('src/components/landing/faq.tsx', 'utf8');
    const stepsSource = readFileSync('src/components/landing/how-it-works.tsx', 'utf8');
    const docsSource = readFileSync('src/app/(marketing)/docs/page.tsx', 'utf8');

    expect(emailTemplates).not.toContain('export function inviteEmail');
    expect(emailTemplates).not.toContain('export function roleChangedEmail');
    expect(emailTemplates).not.toContain('export function newFollowerEmail');
    expect(emailTemplates).not.toContain('export function mentionEmail');
    expect(emailTemplates).not.toContain('accountSuspensionEmail');
    expect(emailTemplates).not.toContain('accountReactivationEmail');
    expect(faqSource).not.toContain('Can I invite my team?');
    expect(stepsSource).not.toContain('invite your first users');
    expect(docsSource).not.toContain('Invite your team');
  });

  it('keeps the the full-stack templates marketing footer complete and developer-safe', () => {
    const footer = readFileSync('src/components/landing/footer.tsx', 'utf8');
    const faq = readFileSync('src/components/landing/faq.tsx', 'utf8');

    expect(footer).toContain("label: 'Documentation'");
    expect(footer).toContain('SITE_CONFIG.urls.docs');
    expect(footer).toContain("label: 'OpenAPI Spec'");
    expect(footer).toContain("label: 'GitHub'");
    expect(footer).toContain("label: 'X'");
    expect(footer).toContain("label: 'LinkedIn'");
    expect(footer).toContain('rel="noopener noreferrer"');
    expect(footer).not.toContain("href: '#features'");
    expect(faq).toContain('PostgreSQL-first');
    expect(faq).not.toContain('migrating is straightforward');
  });

  it('keeps API routes rate-limited or explicitly documents a safe exemption', () => {
    const routeFiles = walkFiles('src/app/api').filter((file) => file.endsWith('/route.ts'));
    const missing = routeFiles.filter((file) => {
      const source = readFileSync(file, 'utf8');
      if (!source.includes('export async function')) return false;
      return !source.includes('rateLimitResponse(')
        && !source.includes('rateLimitUserResponse(')
        && !source.includes('RATE_LIMIT_EXEMPT:');
    });

    expect(missing).toEqual([]);
  });

  it('does not ship Enterprise API versioning aliases in the full-stack templates', () => {
    expect(existsSync('src/app/api/v1/[...path]/route.ts')).toBe(false);

    const proxy = readFileSync('src/proxy.ts', 'utf8');
    expect(proxy).not.toContain('/api/v1/');
  });

  it('does not log direct PII fields through the structured logger', () => {
    const sourceFiles = walkFiles('src').filter((file) => /\.(ts|tsx)$/.test(file));
    const piiLoggerCalls: string[] = [];
    const loggerObjectPattern = /logger\.(debug|info|warn|error)\(\s*\{([\s\S]*?)\}\s*,/g;
    const piiKeyPattern = /\b(to|email|userEmail|recipientEmail)\s*:/;

    for (const file of sourceFiles) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(loggerObjectPattern)) {
        const objectBody = match[2] ?? '';
        if (!piiKeyPattern.test(objectBody)) continue;

        const line = source.slice(0, match.index).split(/\r?\n/).length;
        piiLoggerCalls.push(`${file}:${line}: ${match[0].replace(/\s+/g, ' ').trim()}`);
      }
    }

    expect(piiLoggerCalls).toEqual([]);
  });
});

function walkFiles(root: string): string[] {
  const output: string[] = [];
  for (const entry of readdirSync(root)) {
    const fullPath = join(root, entry).replaceAll('\\', '/');
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      output.push(...walkFiles(fullPath));
    } else {
      output.push(fullPath);
    }
  }
  return output;
}
