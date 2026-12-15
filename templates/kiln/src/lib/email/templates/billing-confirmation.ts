import { SITE_CONFIG } from '@/lib/site-config';
import { buildEmailHtml } from '@/lib/email';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getDashboardUrl(): string {
  // Prefer NEXT_PUBLIC_APP_URL (set per-deployment); fall back to the site-config
  // home URL. Never emit a relative URL from an email — email clients cannot
  // resolve them against the developer's domain.
  const base = process.env.NEXT_PUBLIC_APP_URL || SITE_CONFIG.urls.home;
  return `${base.replace(/\/$/, '')}/billing`;
}

export function billingConfirmationTemplate(data: {
  userName: string;
  planName: string;
  amountFormatted: string;
  periodStart: string;
  periodEnd: string;
}) {
  const dashboardUrl = getDashboardUrl();
  const product = SITE_CONFIG.productName;
  const planName = escapeHtml(data.planName);
  const amount = escapeHtml(data.amountFormatted);
  const period = `${data.periodStart} - ${data.periodEnd}`;
  const periodHtml = escapeHtml(period);
  const built = buildEmailHtml({
    heading: 'Payment confirmed',
    bodyHtmlParagraphs: [
      `Hi ${escapeHtml(data.userName)},`,
      `We received your payment of <strong>${amount}</strong> for the ${planName} plan on ${escapeHtml(product)}.`,
      `Billing period: ${periodHtml}.`,
    ],
    cta: { label: 'View billing history', href: dashboardUrl },
    textParagraphs: [
      `Hi ${data.userName},`,
      `We received your payment of ${data.amountFormatted} for the ${data.planName} plan on ${product}.`,
      `Billing period: ${period}.`,
    ],
  });

  return {
    subject: `${product}: Invoice paid - ${data.planName} plan`,
    ...built,
  };
}
