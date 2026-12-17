/**
 * Stripe Connect — marketplace primitive shim (Phase 3.3).
 *
 * Provides the four service-level building blocks a marketplace template
 * (commerce.mode='marketplace', e.g. Marketplace Stallwold) needs to onboard vendors and
 * route split payments:
 *
 *   1. createExpressAccount       — provision a Connect Express vendor account
 *   2. createAccountLink          — generate the hosted onboarding URL
 *   3. getAccountStatus           — poll Stripe for capability flags
 *   4. createPaymentIntentWithSplit — destination charge with platform fee
 *
 * The shim deliberately stops at the service layer. Vendor-onboarding UI,
 * vendor dashboards, vendor moderation and multi-vendor cart logic ship in
 * Phase 5 (Marketplace family build) — those are domain-specific and live in the
 * marketplace template, not in shared base. This module is what Marketplace (and any
 * future marketplace template) composes against.
 *
 * Stripe API calls use lightweight REST/fetch wrappers so we don't take an SDK
 * dependency in the LITE tier. All operations use
 * the existing platform `STRIPE_SECRET_KEY` — Connect destinations are
 * referenced by their connected-account ID, not a separate key.
 *
 * Webhook gotcha (documented for buyers in CHANGELOG):
 *   `account.updated` events for connected accounts fire on Stripe's Connect
 *   webhook channel, NOT the standard platform channel. Buyers must enable
 *   Connect events on their existing /api/webhooks/stripe endpoint (Stripe
 *   dashboard → Webhooks → "listen to events on Connected accounts") for
 *   capability changes to flow into `connect_accounts.chargesEnabled`.
 */

import { createHash } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { connectAccounts } from '@/lib/db/schema';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { env } from '@/lib/env';

const STRIPE_API = 'https://api.stripe.com/v1';

// Stripe `Account.requirements` shape we surface to callers. We pass through
// the fields that drive UI affordances ("complete onboarding", "verify ID")
// without depending on a Stripe SDK type.
export interface ConnectRequirements {
  currentlyDue: string[];
  eventuallyDue: string[];
  pastDue: string[];
  disabledReason: string | null;
}

export interface ConnectAccountStatus {
  accountId: string;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  requirements: ConnectRequirements;
}

interface StripeAccountResponse {
  id: string;
  charges_enabled?: boolean;
  payouts_enabled?: boolean;
  details_submitted?: boolean;
  requirements?: {
    currently_due?: string[];
    eventually_due?: string[];
    past_due?: string[];
    disabled_reason?: string | null;
  };
}

interface StripePaymentIntentResponse {
  id: string;
  client_secret: string;
  status: string;
  amount: number;
  currency: string;
}

interface StripeAccountLinkResponse {
  url: string;
  expires_at: number;
}

function getStripeKey(): string {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'STRIPE_SECRET_KEY is not set — Stripe Connect operations are unavailable.',
      503,
    );
  }
  return key;
}

function hasEnvValue(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

function shouldUseDemoStripeConnect(): boolean {
  if (env.DEMO_MODE && process.env.NODE_ENV !== 'production') return true;

  const hasStripeSecret = hasEnvValue(process.env.STRIPE_SECRET_KEY);
  if (!hasStripeSecret) {
    if (process.env.NODE_ENV !== 'production') return true;

    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'STRIPE_SECRET_KEY is required before live marketplace payments can be enabled.',
      503,
    );
  }

  if (process.env.NODE_ENV !== 'production') return false;

  if (hasEnvValue(process.env.STRIPE_WEBHOOK_SECRET)) return false;

  throw new AppError(
    'STRIPE_NOT_CONFIGURED',
    'STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are required before live marketplace payments can be enabled.',
    503,
  );
}

async function stripeFetch<T>(
  path: string,
  body: URLSearchParams,
  idempotencyKey?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${getStripeKey()}`,
    'Content-Type': 'application/x-www-form-urlencoded',
  };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const res = await fetch(`${STRIPE_API}${path}`, {
    method: 'POST',
    headers,
    body,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ status: res.status, path, error: err }, 'Stripe Connect API call failed');
    throw new AppError('STRIPE_ERROR', `Stripe Connect call failed (${path})`, 502);
  }

  return res.json() as Promise<T>;
}

// ─── 1. createExpressAccount ──────────────────────────────────────────────

export interface CreateExpressAccountInput {
  /** Vendor email — Stripe will send the onboarding-completion mail here. */
  email: string;
  /** ISO 3166-1 alpha-2 country code (e.g. 'US', 'GB'). Determines payout
   *  schedule and required onboarding fields per Stripe's Connect availability. */
  country: string;
}

/**
 * Create a Stripe Connect Express account for a vendor.
 *
 * In demo/local mode we synthesise a
 * deterministic acct_demo_* ID so unit tests and the buyer's local dev loop
 * exercise the full flow without hitting Stripe.
 */
export async function createExpressAccount(
  input: CreateExpressAccountInput,
): Promise<{ accountId: string }> {
  if (!input.email || !input.country) {
    throw new AppError('VALIDATION_ERROR', 'email and country are required', 400);
  }
  if (input.country.length !== 2) {
    throw new AppError('VALIDATION_ERROR', 'country must be ISO 3166-1 alpha-2', 400);
  }

  if (shouldUseDemoStripeConnect()) {
    const stub = `acct_demo_${createHash('sha256').update(input.email).digest('hex').slice(0, 16)}`;
    logger.info({ email: input.email, stub }, 'createExpressAccount — demo mode stub');
    return { accountId: stub };
  }

  // Idempotency: if a vendor double-submits the onboarding form we collapse
  // duplicates within a 1-hour window — the email is the natural key.
  const idempotencyKey = `connect:account:${createHash('sha256').update(input.email).digest('hex').slice(0, 16)}:${Math.floor(Date.now() / 3_600_000)}`;

  const params = new URLSearchParams({
    type: 'express',
    email: input.email,
    country: input.country.toUpperCase(),
    'capabilities[transfers][requested]': 'true',
    'capabilities[card_payments][requested]': 'true',
  });

  const account = await stripeFetch<StripeAccountResponse>('/accounts', params, idempotencyKey);
  return { accountId: account.id };
}

// ─── 2. createAccountLink ─────────────────────────────────────────────────

export interface CreateAccountLinkInput {
  accountId: string;
  /** Where Stripe sends the vendor after they finish onboarding. */
  returnUrl: string;
  /** Where Stripe sends the vendor if the link expires (15 min) and they retry. */
  refreshUrl: string;
}

/**
 * Generate a hosted Stripe-onboarding URL for a Connect account.
 *
 * The URL is single-use and expires after 15 minutes — the vendor's UI must
 * call this every time it shows the "Continue onboarding" CTA, never cache.
 */
export async function createAccountLink(
  input: CreateAccountLinkInput,
): Promise<{ url: string; expiresAt: number }> {
  if (!input.accountId || !input.returnUrl || !input.refreshUrl) {
    throw new AppError(
      'VALIDATION_ERROR',
      'accountId, returnUrl and refreshUrl are required',
      400,
    );
  }

  if (shouldUseDemoStripeConnect()) {
    const expiresAt = Math.floor(Date.now() / 1000) + 900; // 15 min
    return {
      url: `${input.returnUrl}?demo_onboarding=true&account=${input.accountId}`,
      expiresAt,
    };
  }

  const params = new URLSearchParams({
    account: input.accountId,
    refresh_url: input.refreshUrl,
    return_url: input.returnUrl,
    type: 'account_onboarding',
  });

  const link = await stripeFetch<StripeAccountLinkResponse>('/account_links', params);
  return { url: link.url, expiresAt: link.expires_at };
}

// ─── 3. getAccountStatus ──────────────────────────────────────────────────

/**
 * Fetch a connected account's current capability flags from Stripe.
 *
 * Used by the vendor dashboard to surface "still need to verify ID" / "ready
 * to receive payouts" copy. Webhook handlers also call this when an
 * `account.updated` event arrives, to refresh `connect_accounts` rows from
 * the authoritative Stripe payload.
 */
export async function getAccountStatus(accountId: string): Promise<ConnectAccountStatus> {
  if (!accountId) {
    throw new AppError('VALIDATION_ERROR', 'accountId is required', 400);
  }

  if (shouldUseDemoStripeConnect()) {
    return {
      accountId,
      chargesEnabled: accountId.startsWith('acct_demo_'),
      payoutsEnabled: accountId.startsWith('acct_demo_'),
      detailsSubmitted: accountId.startsWith('acct_demo_'),
      requirements: { currentlyDue: [], eventuallyDue: [], pastDue: [], disabledReason: null },
    };
  }

  const res = await fetch(`${STRIPE_API}/accounts/${encodeURIComponent(accountId)}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${getStripeKey()}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ status: res.status, accountId, error: err }, 'getAccountStatus failed');
    throw new AppError('STRIPE_ERROR', 'Failed to fetch Connect account status', 502);
  }

  const account = (await res.json()) as StripeAccountResponse;
  return {
    accountId: account.id,
    chargesEnabled: account.charges_enabled ?? false,
    payoutsEnabled: account.payouts_enabled ?? false,
    detailsSubmitted: account.details_submitted ?? false,
    requirements: {
      currentlyDue: account.requirements?.currently_due ?? [],
      eventuallyDue: account.requirements?.eventually_due ?? [],
      pastDue: account.requirements?.past_due ?? [],
      disabledReason: account.requirements?.disabled_reason ?? null,
    },
  };
}

// ─── 4. createPaymentIntentWithSplit ──────────────────────────────────────

export interface CreatePaymentIntentWithSplitInput {
  /** Charge amount in the smallest currency unit (cents). */
  amount: number;
  /** ISO 4217 currency code (e.g. 'usd'). */
  currency: string;
  /** Connected account ID receiving the funds (`acct_*`). */
  vendorAccountId: string;
  /** Platform's slice in the smallest currency unit. Must be < amount. */
  applicationFeeAmount: number;
  /** Optional metadata propagated to the PaymentIntent. */
  metadata?: Record<string, string>;
}

/**
 * Create a destination-charge PaymentIntent that splits funds between the
 * platform (application fee) and a connected vendor account.
 *
 * Pattern: `transfer_data[destination]` + `application_fee_amount`. Stripe
 * processes the charge on the platform's account, retains the application
 * fee, and transfers the balance to the vendor — single charge, single
 * dispute window, no separate Transfer record. This is the Stripe-recommended
 * shape for marketplaces where the platform remains the seller-of-record.
 *
 * Caller responsibilities (route layer):
 *   - validate vendor's `chargesEnabled === true` before invoking
 *   - validate `applicationFeeAmount < amount`
 *   - audit-log the result via `commerce.connect.payment_succeeded` /
 *     `commerce.connect.payment_failed` (driven by the webhook handler).
 */
export async function createPaymentIntentWithSplit(
  input: CreatePaymentIntentWithSplitInput,
): Promise<{
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
  status: string;
}> {
  if (input.amount <= 0) {
    throw new AppError('VALIDATION_ERROR', 'amount must be positive', 400);
  }
  if (input.applicationFeeAmount < 0 || input.applicationFeeAmount >= input.amount) {
    throw new AppError(
      'VALIDATION_ERROR',
      'applicationFeeAmount must be >= 0 and < amount',
      400,
    );
  }
  if (!input.vendorAccountId) {
    throw new AppError('VALIDATION_ERROR', 'vendorAccountId is required', 400);
  }
  if (!input.currency || input.currency.length !== 3) {
    throw new AppError('VALIDATION_ERROR', 'currency must be a 3-letter ISO code', 400);
  }

  if (shouldUseDemoStripeConnect()) {
    const stubId = `pi_demo_${uuidv4().replace(/-/g, '').slice(0, 24)}`;
    return {
      clientSecret: `${stubId}_secret_demo`,
      paymentIntentId: stubId,
      amount: input.amount,
      currency: input.currency.toLowerCase(),
      status: 'requires_payment_method',
    };
  }

  // Idempotency: a buyer double-clicking pay must not create two PaymentIntents.
  // Scope by the marketplace order id so two same-vendor, same-amount purchases
  // never collide during Stripe's idempotency retention window.
  const orderScope = input.metadata?.orderId?.trim();
  if (!orderScope) {
    throw new AppError('VALIDATION_ERROR', 'metadata.orderId is required for marketplace payments', 400);
  }
  const idempotencyKey = `marketplace:pi:order:${orderScope}`;

  const params = new URLSearchParams({
    amount: String(input.amount),
    currency: input.currency.toLowerCase(),
    application_fee_amount: String(input.applicationFeeAmount),
    'transfer_data[destination]': input.vendorAccountId,
    'automatic_payment_methods[enabled]': 'true',
  });

  if (input.metadata) {
    for (const [key, value] of Object.entries(input.metadata)) {
      params.set(`metadata[${key}]`, value);
    }
  }

  const intent = await stripeFetch<StripePaymentIntentResponse>(
    '/payment_intents',
    params,
    idempotencyKey,
  );

  return {
    clientSecret: intent.client_secret,
    paymentIntentId: intent.id,
    amount: intent.amount,
    currency: intent.currency,
    status: intent.status,
  };
}

// ─── DB helpers — used by webhook + marketplace checkout route ────────────

/**
 * Upsert the local mirror of a Stripe Connect account's capability flags.
 * Called from the `account.updated` webhook handler.
 */
export async function upsertConnectAccountStatus(params: {
  userId: string;
  stripeAccountId: string;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  country: string;
}): Promise<void> {
  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: connectAccounts.id })
      .from(connectAccounts)
      .where(eq(connectAccounts.stripeAccountId, params.stripeAccountId))
      .limit(1);

    if (existing) {
      await tx
        .update(connectAccounts)
        .set({
          chargesEnabled: params.chargesEnabled,
          payoutsEnabled: params.payoutsEnabled,
          detailsSubmitted: params.detailsSubmitted,
          updatedAt: now,
        })
        .where(eq(connectAccounts.stripeAccountId, params.stripeAccountId));
    } else {
      await tx.insert(connectAccounts).values({
        id: uuidv4(),
        userId: params.userId,
        stripeAccountId: params.stripeAccountId,
        chargesEnabled: params.chargesEnabled,
        payoutsEnabled: params.payoutsEnabled,
        detailsSubmitted: params.detailsSubmitted,
        country: params.country,
        createdAt: now,
        updatedAt: now,
      });
    }
  });
}

/** Look up a connected account by its Stripe ID. Returns null if unknown. */
export async function getConnectAccountByStripeId(stripeAccountId: string) {
  const [row] = await db
    .select()
    .from(connectAccounts)
    .where(eq(connectAccounts.stripeAccountId, stripeAccountId))
    .limit(1);
  return row ?? null;
}
