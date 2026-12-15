import { and, eq, gte, inArray, isNotNull, isNull, ne } from 'drizzle-orm';
import { createHash } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import {
  auditLog,
  apiKeys,
  emailVerifications,
  magicLinks,
  passwordResets,
  sessions,
  subscriptions,
  users,
  webhooks,
} from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';
import { assertReauthenticated } from '@/lib/auth/reauth';
import { logger } from '@/lib/logger';
import { AppError } from '@/lib/errors';
import { env } from '@/lib/env';
import { sendDeletionWebhookBestEffort } from '@/services/deletion-webhook.service';

const STRIPE_API = 'https://api.stripe.com/v1';
const CANCELLABLE_SUBSCRIPTION_STATUSES = [
  'active',
  'trialing',
  'past_due',
  'unpaid',
  'cancellation_pending',
];

export function isCancellableStripeSubscriptionStatus(status: string): boolean {
  return CANCELLABLE_SUBSCRIPTION_STATUSES.includes(status);
}

interface RequestAccountDeletionInput {
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

interface RestoreAccountDeletionInput {
  userId: string;
  actorId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AccountDeletionResult {
  ok: true;
  message: string;
  hardDeleteScheduledAt: string;
}

export async function assertAccountDeletionReauthenticated(input: {
  userId: string;
  sessionId?: string;
  password?: string;
}): Promise<void> {
  await assertReauthenticated({
    userId: input.userId,
    sessionId: input.sessionId,
    password: input.password,
    passwordRequiredMessage: 'Current password is required to delete your account.',
    freshSessionMessage: 'Sign in again before deleting your account.',
  });
}

/**
 * Compliance account-erasure flow.
 *
 * Marks the account as pending deletion, revokes active credentials, records
 * `account.deletion_requested`, then lets the cleanup sweep perform irreversible
 * erasure after SITE_CONFIG.compliance.deletionGraceDays. PII is kept during
 * the grace window so support can restore the account on request.
 */
export async function requestAccountDeletion(
  input: RequestAccountDeletionInput,
): Promise<AccountDeletionResult> {
  const userId = input.userId.trim();
  if (!userId) {
    throw new AppError('VALIDATION_ERROR', 'User id is required', 400);
  }

  const now = new Date().toISOString();
  const hardDeleteScheduledAt = new Date(
    Date.now() + SITE_CONFIG.compliance.deletionGraceDays * 24 * 60 * 60 * 1000,
  ).toISOString();
  // Stripe subscriptions are cancelled as part of the soft-delete (request)
  // path, NOT deferred to hard-delete: we mark them `cancellation_pending` in
  // the transaction below and call Stripe synchronously right after it commits
  // (see cancelPendingStripeSubscriptionsForUser). This stops billing the moment
  // deletion is requested instead of leaving live subscriptions running through
  // the grace window. assertStripeCancellationConfigured fails fast if there are
  // cancellable subs but Stripe is not configured (guarded by STRIPE_SECRET_KEY).
  const subscriptionsToCancel = await getCancellableStripeSubscriptionsForUser(userId);
  assertStripeCancellationConfigured(subscriptionsToCancel);

  await db.transaction(async (tx) => {
    const [deletedUser] = await tx
      .update(users)
      .set({
        deletedAt: now,
        hardDeleteStartedAt: null,
        failedLoginCount: 0,
        lockedUntil: null,
        updatedAt: now,
      })
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .returning({ id: users.id });

    if (!deletedUser) {
      throw new AppError('NOT_FOUND', 'Account not found or already deleted', 404);
    }

    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await tx
      .update(apiKeys)
      .set({ revokedAt: now })
      .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)));
    await tx
      .update(webhooks)
      .set({ active: false, updatedAt: now })
      .where(and(eq(webhooks.userId, userId), eq(webhooks.active, true)));
    if (subscriptionsToCancel.length > 0) {
      await tx
        .update(subscriptions)
        .set({
          status: 'cancellation_pending',
          updatedAt: now,
        })
        .where(
          and(
            eq(subscriptions.userId, userId),
            inArray(
              subscriptions.id,
              subscriptionsToCancel.map((subscription) => subscription.id),
            ),
          ),
        );
    }
    await tx.delete(passwordResets).where(eq(passwordResets.userId, userId));
    await tx.delete(magicLinks).where(eq(magicLinks.userId, userId));
    await tx.delete(emailVerifications).where(eq(emailVerifications.userId, userId));
    await tx.insert(auditLog).values({
      id: uuidv4(),
      userId,
      action: 'account.deletion_requested',
      entityType: 'user',
      entityId: userId,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      details: JSON.stringify({
        graceDays: SITE_CONFIG.compliance.deletionGraceDays,
        scheduledHardDeleteAt: hardDeleteScheduledAt,
      }),
      createdAt: now,
    });
  });

  try {
    await cancelPendingStripeSubscriptionsForUser(userId);
  } catch (err) {
    logger.error(
      { err, userId, subscriptionIds: subscriptionsToCancel.map((subscription) => subscription.id) },
      'Stripe subscription cancellation failed after account deletion was recorded; cleanup will retry',
    );
  }

  await sendDeletionWebhookBestEffort({
    userId,
    event: 'account.deletion_requested',
    deletedAt: now,
    hardDeleteScheduledAt,
  });

  return {
    ok: true,
    message:
      SITE_CONFIG.compliance.deletionGraceDays > 0
        ? 'Account scheduled for deletion. You can recover it within the grace window by contacting support.'
        : 'Account deletion requested. Permanent deletion is queued for the next cleanup run.',
    hardDeleteScheduledAt,
  };
}

function assertStripeCancellationConfigured(
  subscriptionRows: Array<{ id: string; stripeSubscriptionId: string }>,
): void {
  if (subscriptionRows.length === 0 || env.DEMO_MODE || process.env.STRIPE_SECRET_KEY) {
    return;
  }

  throw new AppError(
    'STRIPE_NOT_CONFIGURED',
    'Stripe subscriptions must be cancellable before account deletion can continue.',
    503,
  );
}

async function getCancellableStripeSubscriptionsForUser(
  userId: string,
): Promise<Array<{ id: string; stripeSubscriptionId: string }>> {
  const rows = await db
    .select({
      id: subscriptions.id,
      stripeSubscriptionId: subscriptions.stripeSubscriptionId,
      status: subscriptions.status,
    })
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), isNotNull(subscriptions.stripeSubscriptionId)));

  return rows.filter(
    (row): row is { id: string; stripeSubscriptionId: string; status: string } =>
      Boolean(row.stripeSubscriptionId) && isCancellableStripeSubscriptionStatus(row.status),
  );
}

function stripeCancellationIdempotencyKey(userId: string, subscriptionId: string): string {
  const scope = createHash('sha256')
    .update(`${userId}:${subscriptionId}`)
    .digest('hex')
    .slice(0, 32);
  return `account-delete:${scope}`;
}

async function cancelStripeSubscriptions(
  userId: string,
  subscriptionRows: Array<{ id: string; stripeSubscriptionId: string }>,
): Promise<void> {
  if (subscriptionRows.length === 0 || env.DEMO_MODE) {
    return;
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'Stripe subscriptions must be cancelled before account deletion can continue.',
      503,
    );
  }

  await Promise.all(
    subscriptionRows.map(async (subscription) => {
      const response = await fetch(
        `${STRIPE_API}/subscriptions/${encodeURIComponent(subscription.stripeSubscriptionId)}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${secretKey}`,
            'Idempotency-Key': stripeCancellationIdempotencyKey(
              userId,
              subscription.stripeSubscriptionId,
            ),
          },
        },
      );

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        logger.error(
          {
            status: response.status,
            statusText: response.statusText,
            body: body ? body.slice(0, 200) : undefined,
            stripeSubscriptionId: subscription.stripeSubscriptionId,
          },
          'Stripe subscription cancellation failed before account deletion',
        );
        throw new AppError(
          'STRIPE_ERROR',
          'Stripe subscription cancellation failed. Try again shortly.',
          502,
        );
      }
    }),
  );
}

export async function cancelStripeSubscriptionRowsForUser(
  userId: string,
  subscriptionRows: Array<{ id: string; stripeSubscriptionId: string }>,
): Promise<void> {
  assertStripeCancellationConfigured(subscriptionRows);
  await cancelStripeSubscriptions(userId, subscriptionRows);
}

async function markStripeSubscriptionsCancelled(
  userId: string,
  subscriptionRows: Array<{ id: string; stripeSubscriptionId: string }>,
  input?: RequestAccountDeletionInput,
): Promise<void> {
  if (subscriptionRows.length === 0) {
    return;
  }

  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    await tx
      .update(subscriptions)
      .set({ status: 'cancelled', cancelledAt: now, updatedAt: now })
      .where(
        and(
          eq(subscriptions.userId, userId),
          inArray(
            subscriptions.id,
            subscriptionRows.map((subscription) => subscription.id),
          ),
        ),
      );

    await tx.insert(auditLog).values(
      subscriptionRows.map((subscription) => ({
        id: uuidv4(),
        userId,
        action: 'subscription.cancelled' as const,
        entityType: 'subscription',
        entityId: subscription.id,
        details: JSON.stringify({
          stripeSubscriptionId: subscription.stripeSubscriptionId,
          reason: 'account_deletion_requested',
        }),
        ipAddress: input?.ipAddress ?? null,
        userAgent: input?.userAgent ?? null,
        createdAt: now,
      })),
    );
  });
}

export async function cancelPendingStripeSubscriptionsForUser(userId: string): Promise<void> {
  const subscriptionRows = await getCancellableStripeSubscriptionsForUser(userId);
  await cancelStripeSubscriptionRowsForUser(userId, subscriptionRows);
  await markStripeSubscriptionsCancelled(userId, subscriptionRows);
}

export async function restoreAccountDeletion(
  input: RestoreAccountDeletionInput,
): Promise<{ ok: true; message: string }> {
  const userId = input.userId.trim();
  if (!userId) {
    throw new AppError('VALIDATION_ERROR', 'User id is required', 400);
  }

  const now = new Date().toISOString();
  const restoreCutoff = new Date(
    Date.now() - SITE_CONFIG.compliance.deletionGraceDays * 24 * 60 * 60 * 1000,
  ).toISOString();

  await db.transaction(async (tx) => {
    const [account] = await tx
      .select({ email: users.email })
      .from(users)
      .where(
        and(
          eq(users.id, userId),
          isNotNull(users.deletedAt),
          isNull(users.hardDeleteStartedAt),
          gte(users.deletedAt, restoreCutoff),
        ),
      )
      .limit(1);

    if (!account) {
      throw new AppError('NOT_FOUND', 'Account not found or no longer within the restore window', 404);
    }

    const [activeEmailOwner] = await tx
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, account.email), isNull(users.deletedAt), ne(users.id, userId)))
      .limit(1);

    if (activeEmailOwner) {
      throw new AppError('CONFLICT', 'Email address is already used by another active account', 409);
    }

    const [restoredUser] = await tx
      .update(users)
      .set({ deletedAt: null, hardDeleteStartedAt: null, updatedAt: now })
      .where(
        and(
          eq(users.id, userId),
          isNotNull(users.deletedAt),
          isNull(users.hardDeleteStartedAt),
          gte(users.deletedAt, restoreCutoff),
        ),
      )
      .returning({ id: users.id });

    if (!restoredUser) {
      throw new AppError('NOT_FOUND', 'Account not found or no longer within the restore window', 404);
    }

    await tx.insert(auditLog).values({
      id: uuidv4(),
      userId,
      action: 'account.deletion_restored',
      entityType: 'user',
      entityId: userId,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      details: JSON.stringify({
        actorId: input.actorId ?? null,
        restoredAt: now,
      }),
      createdAt: now,
    });
  });

  logger.info({ userId, actorId: input.actorId ?? null }, 'Account deletion restored');
  return {
    ok: true,
    message: 'Account deletion request cancelled. The account can sign in again.',
  };
}

export async function getStripeCustomerIdsForUser(userId: string): Promise<string[]> {
  const rows = await db
    .select({ stripeCustomerId: subscriptions.stripeCustomerId })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));

  return Array.from(
    new Set(
      rows
        .map((row) => row.stripeCustomerId)
        .filter((customerId): customerId is string => Boolean(customerId)),
    ),
  );
}

export async function deleteStripeCustomers(customerIds: string[]): Promise<void> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || env.DEMO_MODE || customerIds.length === 0) {
    return;
  }

  await Promise.all(
    customerIds.map(async (customerId) => {
      const response = await fetch(`${STRIPE_API}/customers/${encodeURIComponent(customerId)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      });

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(
          `Stripe customer deletion returned ${response.status} ${response.statusText}${
            body ? `: ${body.slice(0, 200)}` : ''
          }`,
        );
      }
    }),
  );
}
