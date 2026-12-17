import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'crypto';
import { logger } from '@/lib/logger';
import { handleStoreStripeWebhook } from '@/services/store-stripe-webhook.service';
import { db } from '@/lib/db';
import { stripeEvents } from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';

const TIMESTAMP_TOLERANCE_SECONDS = 300; // 5 minutes

/**
 * Verify Stripe webhook signature (v1 scheme).
 * Uses Node crypto — no dependency on the stripe package.
 */
function verifyStripeSignature(
  payload: string,
  signatureHeader: string,
  secret: string,
): boolean {
  const parts = signatureHeader.split(',').reduce<{ timestamp?: string; signatures: string[] }>((acc, part) => {
    const [key, value] = part.split('=');
    if (key === 't' && value) acc.timestamp = value;
    if (key === 'v1' && value) acc.signatures.push(value);
    return acc;
  }, { signatures: [] });

  const timestamp = parts.timestamp;

  if (!timestamp || parts.signatures.length === 0) {
    return false;
  }

  const ts = parseInt(timestamp, 10);
  if (isNaN(ts) || Math.abs(Date.now() / 1000 - ts) > TIMESTAMP_TOLERANCE_SECONDS) {
    return false;
  }

  const signedPayload = `${timestamp}.${payload}`;
  const expected = createHmac('sha256', secret).update(signedPayload).digest('hex');
  const expectedBuffer = Buffer.from(expected, 'hex');

  return parts.signatures.some((signature) => {
    try {
      const candidate = Buffer.from(signature, 'hex');
      return candidate.length === expectedBuffer.length && timingSafeEqual(candidate, expectedBuffer);
    } catch {
      return false;
    }
  });
}

/**
 * Stripe webhook endpoint.
 *
 * Processing contract:
 *   1. Verify the v1 signature (rejects forged events).
 *   2. Parse event.id, event.type from the verified JSON body.
 *   3. Insert event.id into `stripe_events` with ON CONFLICT DO NOTHING.
 *      If the insert is a no-op (duplicate), we have already processed this
 *      event → return 200 without re-running the handler.
 *   4. Run `handleWebhookEvent(event)`.
 *   5. On handler success → return 200.
 *      On handler failure → return 500 so Stripe retries (up to 3 days
 *      exponential backoff). The idempotency row stays, blocking accidental
 *      double-apply on retry IF the row committed; on rollback it is gone
 *      so the retry re-runs the handler.
 *
 * Why the 500-on-failure contract matters: a silent 200 on handler exception
 * would permanently desync our store-order payment state from Stripe's - this
 * is a P0 payment data-integrity bug.
 */
export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.commerce.enabled) notFound();
  let body: string;
  try {
    body = await request.text();
  } catch (err) {
    logger.error({ err }, 'Stripe webhook: failed to read body');
    return NextResponse.json(
      { error: { code: 'WEBHOOK_ERROR', message: 'Could not read request body' } },
      { status: 400 },
    );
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

  if (!verifyStripeSignature(body, signature, webhookSecret)) {
    logger.warn('Stripe webhook signature verification failed');
    return NextResponse.json(
      { error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' } },
      { status: 400 },
    );
  }

  let event: { id?: string; type?: string; data?: { object?: unknown } };
  try {
    event = JSON.parse(body);
  } catch {
    logger.warn('Stripe webhook received invalid JSON');
    return NextResponse.json(
      { error: { code: 'INVALID_JSON', message: 'Invalid JSON payload' } },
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
    await db.transaction(async (tx) => {
      // Idempotency guard — atomic ON CONFLICT DO NOTHING.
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
        logger.info({ eventId, eventType }, 'Stripe webhook duplicate — skipping');
        return; // commit (no-op), 200 below
      }

      // Run the handler inside the same transaction so a handler failure
      // rolls back the idempotency marker — next retry will re-run cleanly.
      const eventData = (event.data?.object ?? {}) as Record<string, unknown>;
      await handleStoreStripeWebhook(eventType, eventData, tx);
    });

    logger.info({ eventId, eventType }, 'Stripe webhook processed');
    return NextResponse.json({ received: true });
  } catch (err) {
    // Return 500 so Stripe retries. DO NOT silently 200 — that would
    // permanently desync store-order payment state on transient DB errors.
    logger.error({ err, eventId, eventType }, 'Stripe webhook processing failed — returning 500 for retry');
    return NextResponse.json(
      { error: { code: 'PROCESSING_FAILED', message: 'Webhook processing failed; Stripe will retry' } },
      { status: 500 },
    );
  }
}
