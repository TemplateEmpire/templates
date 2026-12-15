import { describe, it, expect } from 'vitest';
import { SITE_CONFIG } from '@/lib/site-config';

describe('SITE_CONFIG', () => {
  it('exposes developer-facing identity fields', () => {
    expect(SITE_CONFIG.productName).toBe('Nexus');
    expect(SITE_CONFIG.legalEntity.companyName).toBeTruthy();
    expect(SITE_CONFIG.contact.support).toMatch(/@/);
  });

  it('exposes compliance scaffold settings', () => {
    expect(typeof SITE_CONFIG.compliance.deletionGraceDays).toBe('number');
    expect(typeof SITE_CONFIG.compliance.auditLogRetentionDays).toBe('number');
    expect(SITE_CONFIG.regions.uk || SITE_CONFIG.regions.eu || SITE_CONFIG.regions.us).toBe(true);
  });
});
