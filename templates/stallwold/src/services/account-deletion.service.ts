import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  apiKeys,
  connectAccounts,
  emailVerifications,
  magicLinks,
  marketplaceOrders,
  marketplaceProducts,
  marketplaceReviews,
  marketplaceSellers,
  oauthAccounts,
  passwordResets,
  sessions,
  users,
} from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';
import { logger } from '@/lib/logger';
import { logAction } from '@/services/audit.service';
import { AppError } from '@/lib/errors';
import { deleteUploadsForUser } from '@/services/uploads.service';

interface RequestAccountDeletionInput {
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AccountDeletionResult {
  ok: true;
  message: string;
  hardDeleteScheduledAt: string;
}

/**
 * Compliance account-erasure flow.
 *
 * Soft-deletes and anonymises the user immediately, revokes active credentials,
 * records `account.deletion_requested`, then lets the cleanup sweep hard-delete
 * after SITE_CONFIG.compliance.deletionGraceDays.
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
  const anonymisedEmail = `deleted-${userId}@deleted.invalid`;

  await db.transaction(async (tx) => {
    const [deletedUser] = await tx
      .update(users)
      .set({
        deletedAt: now,
        email: anonymisedEmail,
        name: '[deleted]',
        bio: null,
        avatarUrl: null,
        passwordHash: null,
        failedLoginCount: 0,
        lockedUntil: null,
        emailVerified: false,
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
    await tx.delete(passwordResets).where(eq(passwordResets.userId, userId));
    await tx.delete(magicLinks).where(eq(magicLinks.userId, userId));
    await tx.delete(emailVerifications).where(eq(emailVerifications.userId, userId));
    await tx.delete(oauthAccounts).where(eq(oauthAccounts.userId, userId));
    await tx.delete(connectAccounts).where(eq(connectAccounts.userId, userId));
    await tx
      .update(marketplaceOrders)
      .set({
        buyerUserId: null,
        buyerEmail: anonymisedEmail,
        buyerName: '[deleted]',
        shippingCity: null,
        updatedAt: now,
      })
      .where(eq(marketplaceOrders.buyerUserId, userId));
    await tx
      .update(marketplaceReviews)
      .set({
        userId: null,
        title: '[deleted]',
        body: null,
      })
      .where(eq(marketplaceReviews.userId, userId));

    const sellers = await tx
      .select({ id: marketplaceSellers.id })
      .from(marketplaceSellers)
      .where(eq(marketplaceSellers.userId, userId));
    for (const seller of sellers) {
      await tx
        .update(marketplaceReviews)
        .set({
          sellerResponse: null,
          sellerRespondedAt: null,
        })
        .where(eq(marketplaceReviews.sellerId, seller.id));
      await tx
        .update(marketplaceProducts)
        .set({
          status: 'paused',
          updatedAt: now,
        })
        .where(eq(marketplaceProducts.sellerId, seller.id));
      await tx
        .update(marketplaceSellers)
        .set({
          storeName: '[deleted seller]',
          slug: `deleted-${seller.id}`,
          tagline: null,
          bio: null,
          status: 'paused',
          payoutStatus: 'disabled',
          stripeAccountId: null,
          updatedAt: now,
        })
        .where(eq(marketplaceSellers.id, seller.id));
    }
  });

  await deleteUploadsForUser(userId, {
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  await logAction({
    userId,
    action: 'account.deletion_requested',
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    details: {
      graceDays: SITE_CONFIG.compliance.deletionGraceDays,
      scheduledHardDeleteAt: hardDeleteScheduledAt,
    },
  });

  fireDeletionWebhook(userId, now).catch((err) =>
    logger.warn({ err, userId }, 'deletion webhook failed (non-fatal)'),
  );

  return {
    ok: true,
    message: SITE_CONFIG.compliance.deletionGraceDays > 0
      ? 'Account scheduled for deletion. You can recover it within the grace window by contacting support.'
      : 'Account deletion requested. Permanent deletion is queued for the next cleanup run.',
    hardDeleteScheduledAt,
  };
}

async function fireDeletionWebhook(userId: string, deletedAt: string): Promise<void> {
  const url = process.env.DELETION_WEBHOOK_URL;
  if (!url) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, deletedAt }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Deletion webhook returned ${response.status} ${response.statusText}`);
    }
  } finally {
    clearTimeout(timeout);
  }
}
