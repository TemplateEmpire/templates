import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import { notificationPreferences, plans, subscriptions, users } from '@/lib/db/schema';
import { buildEmailHtml, sendEmail } from '@/lib/email';
import { billingConfirmationTemplate } from '@/lib/email/templates/billing-confirmation';
import { SITE_CONFIG } from '@/lib/site-config';
import { logger } from '@/lib/logger';
import type { UserWebhookDispatch } from './user-webhook-delivery.service';

function currencyFrom(value: unknown): string {
  return typeof value === 'string' && value.trim() ? value.toUpperCase() : 'USD';
}

function centsFrom(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function isoDateFrom(value: unknown): string {
  if (typeof value !== 'string') return new Date().toISOString().slice(0, 10);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value.slice(0, 10) : parsed.toISOString().slice(0, 10);
}

function formatAmount(amountCents: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amountCents / 100);
}

async function billingRecipient(userId: string) {
  const [row] = await db
    .select({
      email: users.email,
      name: users.name,
      planName: plans.name,
      billingEmailEnabled: notificationPreferences.emailEnabled,
    })
    .from(users)
    .leftJoin(subscriptions, eq(subscriptions.userId, users.id))
    .leftJoin(plans, eq(plans.id, subscriptions.planId))
    .leftJoin(
      notificationPreferences,
      and(
        eq(notificationPreferences.userId, users.id),
        eq(notificationPreferences.notificationType, 'billing'),
      ),
    )
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);

  if (!row || row.billingEmailEnabled === false) {
    return null;
  }

  return row;
}

async function sendBillingConfirmation(dispatch: UserWebhookDispatch) {
  const recipient = await billingRecipient(dispatch.userId);
  if (!recipient) return;

  const currency = currencyFrom(dispatch.data.currency);
  const amountCents = centsFrom(dispatch.data.amountCents);
  const email = billingConfirmationTemplate({
    userName: recipient.name || recipient.email,
    planName: recipient.planName ?? 'current',
    amountFormatted: formatAmount(amountCents, currency),
    periodStart: isoDateFrom(dispatch.data.periodStart),
    periodEnd: isoDateFrom(dispatch.data.periodEnd),
  });

  await sendEmail({ to: recipient.email, ...email });
}

export async function sendBillingConfirmationEmails(dispatches: UserWebhookDispatch[]): Promise<void> {
  const invoicePaidDispatches = dispatches.filter((dispatch) => dispatch.eventType === 'invoice.paid');

  await Promise.all(
    invoicePaidDispatches.map(async (dispatch) => {
      try {
        await sendBillingConfirmation(dispatch);
      } catch (err) {
        logger.error(
          { err, eventType: dispatch.eventType },
          'Billing confirmation email failed',
        );
      }
    }),
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function trialEndingTemplate(data: { userName: string; planName: string }) {
  const product = SITE_CONFIG.productName;
  const base = process.env.NEXT_PUBLIC_APP_URL || SITE_CONFIG.urls.home;
  const billingUrl = `${base.replace(/\/$/, '')}/billing`;
  const built = buildEmailHtml({
    heading: 'Your free trial is ending soon',
    bodyHtmlParagraphs: [
      `Hi ${escapeHtml(data.userName)},`,
      `Your ${escapeHtml(data.planName)} trial on ${escapeHtml(product)} ends in a few days. To keep your access, add or confirm a payment method before it ends. You will be billed automatically when the trial converts.`,
      `If you would rather not continue, you can cancel anytime before the trial ends and you will not be charged.`,
    ],
    cta: { label: 'Manage billing', href: billingUrl },
    textParagraphs: [
      `Hi ${data.userName},`,
      `Your ${data.planName} trial on ${product} ends in a few days. Add or confirm a payment method before it ends to keep your access, or cancel anytime to avoid being charged.`,
    ],
  });
  return { subject: `${product}: Your trial is ending soon`, ...built };
}

/**
 * Trial-ending reminder (Stripe `customer.subscription.trial_will_end`).
 * Resolves the local user from the Stripe subscription id and emails them,
 * respecting their billing email preference. Best-effort: silently returns when
 * the subscription/user is unknown or billing email is disabled.
 */
export async function sendTrialEndingEmail(stripeSubscriptionId: string): Promise<void> {
  const [sub] = await db
    .select({ userId: subscriptions.userId })
    .from(subscriptions)
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId))
    .limit(1);
  if (!sub) {
    logger.warn({ stripeSubscriptionId }, 'trial_will_end: no local subscription for Stripe id');
    return;
  }

  const recipient = await billingRecipient(sub.userId);
  if (!recipient) return;

  const email = trialEndingTemplate({
    userName: recipient.name || recipient.email,
    planName: recipient.planName ?? 'current',
  });
  await sendEmail({ to: recipient.email, ...email });
}

/**
 * Operational alert for a Stripe `charge.dispute.created`. Emails the developer's
 * configured support address so they can respond with evidence before the
 * Stripe deadline. The dispute is also persisted (see billing.webhook.service)
 * and logged at error level for monitoring/paging.
 */
export async function sendDisputeAdminAlertEmail(input: {
  disputeId: string;
  chargeId?: string;
  amountFormatted: string;
  reason?: string;
  status: string;
  userId: string | null;
}): Promise<void> {
  const product = SITE_CONFIG.productName;
  const detailRows: Array<[string, string]> = [
    ['Dispute', input.disputeId],
    ['Charge', input.chargeId ?? '-'],
    ['Amount', input.amountFormatted],
    ['Reason', input.reason ?? '-'],
    ['Status', input.status],
    ['User', input.userId ?? 'unresolved'],
  ];
  const built = buildEmailHtml({
    heading: 'Action required: a payment was disputed',
    bodyHtmlParagraphs: [
      `A charge on ${escapeHtml(product)} has been disputed by the cardholder. Submit evidence in the Stripe Dashboard before the response deadline, or the dispute is lost by default.`,
      `<strong>Details</strong><br/>${detailRows.map(([k, v]) => `${escapeHtml(k)}: ${escapeHtml(v)}`).join('<br/>')}`,
    ],
    cta: { label: 'Open Stripe disputes', href: 'https://dashboard.stripe.com/disputes' },
    textParagraphs: [
      `A charge on ${product} has been disputed. Submit evidence in the Stripe Dashboard before the deadline.`,
      detailRows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    ],
  });
  await sendEmail({ to: SITE_CONFIG.contact.support, subject: `${product}: Payment disputed (${input.status})`, ...built });
}
