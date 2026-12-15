/* DEMO_CONTENT */
export type BillingPlanSlug = 'free' | 'pro' | 'business';

export interface BillingPlanCatalogItem {
  name: string;
  slug: BillingPlanSlug;
  priceMonthlyCents: number;
  priceAnnualCents: number;
  features: string[];
  limits: {
    apiCallsPerMonth: number;
    apiKeys: number;
    storageMb: number;
    webhooks: number;
  };
  marketing: {
    responseTime: string;
    emailSupport: boolean;
  };
  sortOrder: number;
}

export const BILLING_PLAN_CATALOG: BillingPlanCatalogItem[] = [
  {
    name: 'Free',
    slug: 'free',
    priceMonthlyCents: 0,
    priceAnnualCents: 0,
    features: ['100 API calls/month', '1 API key', '100 MB storage', 'Community support'],
    limits: { apiCallsPerMonth: 100, apiKeys: 1, storageMb: 100, webhooks: 0 },
    marketing: {
      responseTime: 'Community',
      emailSupport: false,
    },
    sortOrder: 0,
  },
  {
    name: 'Pro',
    slug: 'pro',
    priceMonthlyCents: 1900,
    priceAnnualCents: 19000,
    features: [
      '10,000 API calls/month',
      '5 API keys',
      'Webhook integrations',
      '5 GB storage',
      'Priority support',
    ],
    limits: { apiCallsPerMonth: 10000, apiKeys: 5, storageMb: 5000, webhooks: 5 },
    marketing: {
      responseTime: 'Priority',
      emailSupport: true,
    },
    sortOrder: 1,
  },
  {
    name: 'Business',
    slug: 'business',
    priceMonthlyCents: 4900,
    priceAnnualCents: 49000,
    features: [
      'Everything in Pro',
      '100,000 API calls/month',
      '100 API keys',
      '100 webhooks',
      '50 GB storage',
      'Dedicated support',
    ],
    limits: { apiCallsPerMonth: 100000, apiKeys: 100, storageMb: 50000, webhooks: 100 },
    marketing: {
      responseTime: 'Dedicated',
      emailSupport: true,
    },
    sortOrder: 2,
  },
];
