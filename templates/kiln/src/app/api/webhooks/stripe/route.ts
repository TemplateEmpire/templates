import { after, NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import Stripe from 'stripe';
import { logger } from '@/lib/logger';
import { handleWebhookEvent } from '@/services/billing.service';
import { db } from '@/lib/db';
import { stripeEvents } from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  deliverUserWebhookEvents,
  type UserWebhookDispatch,
} from '@/services/user-webhook-delivery.service';
import { sendBillingConfirmationEmails } from '@/services/billing-email.service';
import { createBillingEventNotifications } from '@/services/notification.service';
import { handleApiError, readRawBody } from '@/lib/api-utils';

const TIMESTAMP_TOLERANCE_SECONDS = 300; // 5 minutes
const STRIPE_WEBHOOK_MAX_BODY_BYTES = 256 * 1024;

async function runPostCommitSideEffects(
  eventId: string,
  eventType: string,
  dispatches: UserWebhookDispatch[],
) {
  if (dispatches.length === 0) return;

  try {
    await Promise.all([
      deliverUserWebhookEvents(dispatches),
      sendBillingConfirmationEmails(dispatches),
      createBillingEventNotifications(dispatches),
    ]);
  } catch (err) {
    // Stripe state is already committed at this point. Returning 500 would
    // cause a retry that hits the idempotency guard and cannot replay these
    // secondary side effects, so log and keep the canonical Stripe response 200.
    logger.error({ err, eventId, eventType }, 'Stripe webhook side effects failed after commit');
  }
}

function schedulePostCommitSideEffects(
  eventId: string,
  eventType: string,
  dispatches: UserWebhookDispatch[],
) {
  if (dispatches.length === 0) return;

  const task = () => runPostCommitSideEffects(eventId, eventType, dispatches);

  try {
    after(task);
  } catch (err) {
    // Unit tests and some non-Next runners do not provide request async
    // storage for `after()`. Keep the production path non-blocking and still
    // exercise the best-effort side-effect path in those environments.
    logger.debug({ err, eventId, eventType }, 'Next after() unavailable for Stripe webhook side effects');
    void task();
  }
}

/**
 * Stripe webhook endpoint.
 *
 * RATE_LIMIT_EXEMPT: this endpoint is authenticated by Stripe-Signature and
 * guarded by event-id idempotency. Public IP/path bucket limits can drop
 * legitimate Stripe retries and leave subscription state desynchronised.
 *
 * Processing contract:
 *   1. Verify the v1 signature with Stripe's official SDK verifier.
 *   2. Read event.id, event.type from the verified event.
 *   3. Insert event.id into `stripe_events` with ON CONFLICT DO NOTHING.
 *      If the insert is a no-op (duplicate), we have already processed this
 *      event: return 200 without re-running the handler.
 *   4. Run `handleWebhookEvent(event)` inside the same transaction.
 *   5. After commit, schedule secondary notifications/user-webhooks.
 *   6. On handler success: return 200.
 *      On handler failure: return 500 so Stripe retries (up to 3 days
 *      exponential backoff). The idempotency row stays, blocking accidental
 *      double-apply on retry IF the row committed; on rollback it is gone
 *      so the retry re-runs the handler.
 *
 * Why the 500-on-failure contract matters: a silent 200 on handler exception
 * would permanently desync our subscription state from Stripe's; this is a
 * P0 billing data-integrity bug.
 */
export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.commerce.enabled) notFound();
  let body: string;
  try {
    // Do NOT require Content-Length: reverse proxies (Cloudflare, ALB, some
    // nginx configs) strip or rewrite it, which would make us return 411 — and
    // Stripe treats 4xx as permanent (no retry), silently losing the event. The
    // streaming reader below enforces the byte cap on the actual bytes regardless.
    body = await readRawBody(request, STRIPE_WEBHOOK_MAX_BODY_BYTES);
  } catch (err) {
    logger.error({ err }, 'Stripe webhook: failed to read body');
    return handleApiError(err, request);
  }

  const signature = request.headers.get('stripe-signature');
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature) {
    return NextResponse.json(
      { error: { code: 'MISSING_SIGNATURE', message: 'Missing stripe-signature header' } },
      { status: 400 },
    );
  }

  if (!stripeKey || !webhookSecret) {
    logger.warn('Stripe webhook received but Stripe is not configured');
    return NextResponse.json(
      { error: { code: 'STRIPE_NOT_CONFIGURED', message: 'Stripe is not configured' } },
      { status: 503 },
    );
  }

  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret,
      TIMESTAMP_TOLERANCE_SECONDS,
    );
  } catch (err) {
    logger.warn({ err }, 'Stripe webhook signature verification failed');
    return NextResponse.json(
      { error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' } },
      { status: 400 },
    );
  }

  const eventId = event.id;
  const eventType = event.type;

  if (!eventId || !eventType) {
    logger.warn({ eventId, eventType }, 'Stripe webhook missing id or type');
    return NextResponse.json(
      { error: { code: 'INVALID_EVENT', message: 'Event payload missing id or type' } },
      { status: 400 },
    );
  }

  try {
    let userWebhookDispatches: UserWebhookDispatch[] = [];
    await db.transaction(async (tx) => {
      // Idempotency guard: atomic ON CONFLICT DO NOTHING.
      const inserted = await tx
        .insert(stripeEvents)
        .values({
          eventId,
          eventType,
          receivedAt: new Date().toISOString(),
        })
        .onConflictDoNothing({ target: stripeEvents.eventId })
        .returning({ eventId: stripeEvents.eventId });

      if (inserted.length === 0) {
        logger.info({ eventId, eventType }, 'Stripe webhook duplicate; skipping');
        return; // commit (no-op), 200 below
      }

      // Run the handler inside the same transaction so a handler failure
      // rolls back the idempotency marker, so the next retry re-runs cleanly.
      const eventData = (event.data.object ?? {}) as unknown as Record<string, unknown>;
      userWebhookDispatches = (await handleWebhookEvent(eventType, eventData, tx)) ?? [];
    });

    schedulePostCommitSideEffects(eventId, eventType, userWebhookDispatches);

    logger.info({ eventId, eventType }, 'Stripe webhook processed');
    return NextResponse.json({ received: true });
  } catch (err) {
    // Return 500 so Stripe retries. DO NOT silently 200; that would
    // permanently desync subscription state on transient DB errors.
    logger.error(
      { err, eventId, eventType },
      'Stripe webhook processing failed; returning 500 for retry',
    );
    return NextResponse.json(
      {
        error: {
          code: 'PROCESSING_FAILED',
          message: 'Webhook processing failed; Stripe will retry',
        },
      },
      { status: 500 },
    );
  }
}
