import { buildEmailHtml } from '@/lib/email';
import { SITE_CONFIG } from '@/lib/site-config';

function getBillingUrl(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || SITE_CONFIG.urls.home;
  return `${base.replace(/\/$/, '')}/billing`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function usageAlertTemplate(data: {
  userName: string;
  resourceName: string;
  currentUsage: number;
  limit: number;
  percentUsed: number;
}) {
  const billingUrl = getBillingUrl();
  const built = buildEmailHtml({
    heading: 'Usage alert',
    bodyHtmlParagraphs: [
      `Hi ${escapeHtml(data.userName)},`,
      `You've used <strong>${data.percentUsed}%</strong> of your ${escapeHtml(data.resourceName)} allocation on ${escapeHtml(SITE_CONFIG.productName)} this month.`,
      `Current usage: ${data.currentUsage.toLocaleString()} of ${data.limit.toLocaleString()}.`,
    ],
    cta: { label: 'Review billing', href: billingUrl },
    textParagraphs: [
      `Hi ${data.userName},`,
      `You've used ${data.percentUsed}% of your ${data.resourceName} allocation on ${SITE_CONFIG.productName} this month.`,
      `Current usage: ${data.currentUsage.toLocaleString()} of ${data.limit.toLocaleString()}.`,
    ],
  });

  return {
    subject: `${SITE_CONFIG.productName}: Usage alert - ${data.percentUsed}% of ${data.resourceName} limit reached`,
    ...built,
  };
}
