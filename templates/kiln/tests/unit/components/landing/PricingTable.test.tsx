// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PricingTable } from '@/components/landing/pricing-table';
import { BILLING_PLAN_CATALOG } from '@/lib/billing/plans';

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds = [];
  disconnect = vi.fn();
  observe = vi.fn();
  takeRecords = vi.fn(() => []);
  unobserve = vi.fn();
}

describe('PricingTable', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('keeps developer-facing plan limits aligned with the seeded billing plans', () => {
    render(<PricingTable />);

    for (const plan of BILLING_PLAN_CATALOG) {
      expect(screen.getAllByText(plan.name)).not.toHaveLength(0);
      expect(screen.getAllByText(`$${plan.priceMonthlyCents / 100}`)).not.toHaveLength(0);
      expect(screen.getAllByText(plan.limits.apiKeys.toLocaleString('en-US'))).not.toHaveLength(0);
    }

    const business = BILLING_PLAN_CATALOG.find((plan) => plan.slug === 'business');
    expect(business).toBeDefined();
    expect(screen.getAllByText(`Up to ${business?.limits.webhooks.toLocaleString('en-US')}`)).not.toHaveLength(0);
    expect(screen.queryByText('50')).not.toBeInTheDocument();
    expect(screen.queryByText('Unlimited')).not.toBeInTheDocument();
  });
});
