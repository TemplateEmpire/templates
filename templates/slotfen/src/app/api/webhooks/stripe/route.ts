import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'crypto';
import { logger } from '@/lib/logger';
import { handleBookingStripeWebhook } from '@/services/booking-stripe-webhook.service';
import { db } from '@/lib/db';
import { stripeEvents } from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';

const TIMESTAMP_TOLERANCE_SECONDS = 300;

function verifyStripeSignature(payload: string, signatureHeader: string, secret: string): boolean {
  let timestamp: string | undefined;
  const signatures: string[] = [];

  for (const part of signatureHeader.split(',')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;
    const key = part.slice(0, separator);
    const value = part.slice(separator + 1);
    if (key === 't') timestamp = value;
    if (key === 'v1' && value) signatures.push(value);
  }

  if (!timestamp || signatures.length === 0) return false;

  const ts = parseInt(timestamp, 10);
  if (isNaN(ts) || Math.abs(Date.now() / 1000 - ts) > TIMESTAMP_TOLERANCE_SECONDS) {
    return false;
  }

  const expected = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');

  for (const signature of signatures) {
    try {
      if (timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) {
        return true;
      }
    } catch {
      // Ignore malformed candidate signatures and keep checking the rest.
    }
  }

  return false;
}

/**
 * Stripe webhook extension point for paid booking confirmations.
 *
 * Disabled in Slotfen by `SITE_CONFIG.commerce.mode = 'none'`; Pro/Enterprise
 * editions can enable the payment mode without reworking the idempotency path.
 *
 * Contract:
 * 1. Verify Stripe's v1 signature.
 * 2. Insert `event.id` into `stripe_events` with ON CONFLICT DO NOTHING.
 * 3. Run booking payment reconciliation in the same transaction.
 * 4. Return 500 on handler failure so Stripe retries instead of silently
 *    desynchronising booking payment state.
 */
export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.commerce.enabled || SITE_CONFIG.commerce.mode !== 'payment') notFound();

  const signature = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!signature) {
    return NextResponse.json(
      { error: { code: 'MISSING_SIGNATURE', message: 'Missing stripe-signature header' } },
      { status: 400 },
    );
  }

  if (!stripeKey || !webhookSecret) {
    logger.warn('Stripe booking webhook received but Stripe is not configured');
    return NextResponse.json(
      { error: { code: 'STRIPE_NOT_CONFIGURED', message: 'Stripe is not configured' } },
      { status: 503 },
    );
  }

  const body = await request.text();
  if (!verifyStripeSignature(body, signature, webhookSecret)) {
    logger.warn('Stripe booking webhook signature verification failed');
    return NextResponse.json(
      { error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' } },
      { status: 400 },
    );
  }

  let event: { id?: string; type?: string; data?: { object?: unknown } };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_JSON', message: 'Invalid JSON payload' } },
      { status: 400 },
    );
  }

  const eventId = event.id;
  const eventType = event.type;

  if (!eventId || !eventType) {
    return NextResponse.json(
      { error: { code: 'INVALID_EVENT', message: 'Event payload missing id or type' } },
      { status: 400 },
    );
  }

  try {
    await db.transaction(async (tx) => {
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
        logger.info({ eventId, eventType }, 'Stripe booking webhook duplicate - skipping');
        return;
      }

      await handleBookingStripeWebhook(
        eventType,
        (event.data?.object ?? {}) as Record<string, unknown>,
        tx,
      );
    });

    logger.info({ eventId, eventType }, 'Stripe booking webhook processed');
    return NextResponse.json({ received: true });
  } catch (err) {
    logger.error({ err, eventId, eventType }, 'Stripe booking webhook processing failed');
    return NextResponse.json(
      { error: { code: 'PROCESSING_FAILED', message: 'Webhook processing failed; Stripe will retry' } },
      { status: 500 },
    );
  }
}
