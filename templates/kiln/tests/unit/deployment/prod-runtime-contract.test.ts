import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('production runtime deployment contract', () => {
  it('requires a real public app URL and carries runtime tunables', () => {
    const compose = readFileSync('docker-compose.prod.yml', 'utf8');

    expect(compose).toContain('NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL:?NEXT_PUBLIC_APP_URL is required}');
    expect(compose).toContain('JWT_ACCESS_TOKEN_EXPIRY=${JWT_ACCESS_TOKEN_EXPIRY:-15m}');
    expect(compose).toContain('JWT_REFRESH_TOKEN_EXPIRY=${JWT_REFRESH_TOKEN_EXPIRY:-7d}');
    expect(compose).toContain('TRUST_PROXY_HEADERS=${TRUST_PROXY_HEADERS:-false}');
  });

  it('does not ship an unused Stripe publishable key variable', () => {
    const envExample = readFileSync('.env.example', 'utf8');
    const compose = readFileSync('docker-compose.prod.yml', 'utf8');

    expect(envExample).not.toContain('STRIPE_PUBLISHABLE_KEY');
    expect(compose).not.toContain('STRIPE_PUBLISHABLE_KEY');
  });

  it('documents upload provider selection through SITE_CONFIG rather than stale env names', () => {
    const dockerfile = readFileSync('Dockerfile', 'utf8');

    expect(dockerfile).not.toContain('UPLOAD_PROVIDER=s3');
    expect(dockerfile).toContain('SITE_CONFIG.uploads.provider');
  });
});
