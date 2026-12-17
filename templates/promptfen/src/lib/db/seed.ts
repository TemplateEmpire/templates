import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createHash, createCipheriv, randomBytes } from 'crypto';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

function encryptWebhookSecret(plaintext: string): string {
  const jwt = process.env.JWT_SECRET || 'dev-only-webhook-key';
  const key = createHash('sha256').update(`webhook-secret-encryption:${jwt}`).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

// Override via SEED_PASSWORD env var; defaults are for local development only.
const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!!';

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

export async function seedDatabase(db: AppDatabase): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    logger.warn('Refusing to seed in production. Set NODE_ENV=development or DEMO_MODE=true to seed.');
    return;
  }

  // Idempotency guard — skip if the canonical demo admin already exists.
  // Re-running `pnpm db:seed` on a populated dev/demo database should be a
  // no-op, not a unique-constraint crash.
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'admin@example.com'))
    .limit(1);
  if (existing.length > 0) {
    logger.info('Seed skipped: admin@example.com already exists. Delete or truncate the users table to re-seed.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const now = new Date().toISOString();

  const adminId = uuidv4();
  const userId = uuidv4();
  const demoApiKey = `${SITE_CONFIG.apiKeys.prefix}demo_000000000000000000000000`;
  const oldDemoApiKey = `${SITE_CONFIG.apiKeys.prefix}old_0000000000000000000000000`;

  await db.transaction(async (tx) => {
    // ─── Users ──────────────────────────────────────────
    await tx.insert(schema.users)
      .values([
        {
          id: adminId,
          email: 'admin@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Admin',
          role: 'admin',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: userId,
          email: 'demo@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Demo User',
          role: 'user',
          createdAt: now,
          updatedAt: now,
        },
      ]);

    // ─── API Keys (1 active, 1 revoked) ─────────────────
    await tx.insert(schema.apiKeys)
      .values([
        {
          id: uuidv4(),
          userId,
          name: 'Production Key',
          keyPrefix: demoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(demoApiKey).digest('hex'),
          lastUsedAt: daysAgo(1),
          revokedAt: null,
          createdAt: daysAgo(60),
        },
        {
          id: uuidv4(),
          userId,
          name: 'Old Test Key',
          keyPrefix: oldDemoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(oldDemoApiKey).digest('hex'),
          lastUsedAt: daysAgo(30),
          revokedAt: daysAgo(14),
          createdAt: daysAgo(80),
        },
      ]);

    // ─── Webhook + Events + Deliveries ──────────────────
    const webhookId = uuidv4();
    const demoWebhookSecret = 'whsec_demo_000000000000000000000000000000000000000000000000';
    await tx.insert(schema.webhooks)
      .values({
        id: webhookId,
        userId,
        url: 'https://example.com/webhook',
        encryptedSecret: encryptWebhookSecret(demoWebhookSecret),
        active: true,
        createdAt: daysAgo(30),
        updatedAt: now,
      });

    const eventTypes = ['ai.message.created', 'ai.usage.threshold', 'ai.conversation.exported', 'api_key.created', 'api_key.revoked'];
    await tx.insert(schema.webhookEvents)
      .values(eventTypes.map((et) => ({ webhookId, eventType: et })));

    for (let i = 0; i < 5; i++) {
      await tx.insert(schema.webhookDeliveries)
        .values({
          id: uuidv4(),
          webhookId,
          eventType: eventTypes[i]!,
          payload: JSON.stringify({ event: eventTypes[i], timestamp: daysAgo(i) }),
          responseStatus: 200,
          responseBody: '{"ok":true}',
          deliveredAt: daysAgo(i),
        });
    }

    // ─── Notifications (25, mix of read/unread) ─────────
    const notifTypes = ['ai_usage', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      ai_usage: ['Token limit approaching', 'Conversation exported', 'Provider fallback used', 'Prompt template saved', 'Monthly usage reset'],
      security: ['New login detected', 'Password changed', 'API key created', 'Session revoked', 'Two-factor enabled'],
      system: ['Maintenance scheduled', 'New feature available', 'Terms of service updated', 'Welcome to Pro!', 'System update complete'],
      product: ['New feature released', 'Product update available', 'Beta access granted', 'Feature deprecated', 'Usage report ready'],
      marketing: ['Special offer available', 'Webinar invitation', 'Newsletter published', 'Community event', 'Referral reward earned'],
    };
    for (let i = 0; i < 25; i++) {
      const type = notifTypes[i % 5]!;
      const titles = notifTitles[type]!;
      await tx.insert(schema.notifications)
        .values({
          id: uuidv4(),
          userId,
          type,
          title: titles[Math.floor(i / 5)]!,
          body: `Details for notification ${i + 1}`,
          actionUrl: i % 3 === 0 ? '/settings' : null,
          readAt: i < 15 ? daysAgo(i) : null,
          createdAt: daysAgo(i),
        });
    }

    // ─── Notification Preferences (5 types) ─────────────
    for (const type of notifTypes) {
      await tx.insert(schema.notificationPreferences)
        .values({
          id: uuidv4(),
          userId,
          notificationType: type,
          emailEnabled: type !== 'system',
          inAppEnabled: true,
          createdAt: now,
          updatedAt: now,
        });
    }

    // ─── Audit Log (60 entries) ─────────────────────────
    const promptTemplates = [
      {
        id: uuidv4(),
        userId: null,
        title: 'Product brief',
        description: 'Turn rough notes into goals, scope, risks, and next actions.',
        prompt: 'Convert these notes into a product brief with goals, users, scope, risks, and next actions:\n\n',
        category: 'Planning',
        builtIn: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        userId: null,
        title: 'Code review',
        description: 'Lead with P0/P1/P2 findings and concrete test gaps.',
        prompt: 'Review this change critically. Lead with P0/P1/P2 findings, then test gaps:\n\n',
        category: 'Engineering',
        builtIn: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        userId,
        title: 'Launch checklist',
        description: 'Create a launch checklist for a high-risk product release.',
        prompt: 'Create a launch checklist with owners, blockers, fallback plan, and post-release checks:\n\n',
        category: 'Operations',
        builtIn: false,
        createdAt: now,
        updatedAt: now,
      },
    ];
    await tx.insert(schema.aiPromptTemplates).values(promptTemplates);

    const aiConversationId = uuidv4();
    await tx.insert(schema.aiConversations).values({
      id: aiConversationId,
      userId,
      title: 'Review onboarding friction',
      provider: 'demo',
      model: 'demo-promptfen',
      systemPrompt: 'You are Promptfen, a concise AI workbench assistant. Ask clarifying questions only when needed and return practical next steps.',
      maxTokens: 4000,
      pinned: true,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    });

    const userMessageId = uuidv4();
    const assistantMessageId = uuidv4();
    await tx.insert(schema.aiMessages).values([
      {
        id: userMessageId,
        conversationId: aiConversationId,
        userId,
        role: 'user',
        content: 'Summarise the biggest risks in our onboarding flow before we turn on paid acquisition.',
        provider: 'demo',
        model: 'demo-promptfen',
        inputTokens: 36,
        outputTokens: 0,
        costUsdMicros: 0,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      {
        id: assistantMessageId,
        conversationId: aiConversationId,
        userId,
        role: 'assistant',
        content: '### Onboarding risk summary\n\n1. Reduce first-run choice overload.\n2. Keep demo credentials visible on the login path.\n3. Track activation events before scaling traffic.\n\n```ts\nconst activationEvent = "first_successful_ai_response";\n```',
        provider: 'demo',
        model: 'demo-promptfen',
        inputTokens: 36,
        outputTokens: 64,
        costUsdMicros: 0,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
    ]);

    await tx.insert(schema.aiUsageEvents).values({
      id: uuidv4(),
      userId,
      conversationId: aiConversationId,
      messageId: assistantMessageId,
      provider: 'demo',
      model: 'demo-promptfen',
      inputTokens: 36,
      outputTokens: 64,
      costUsdMicros: 0,
      createdAt: daysAgo(1),
    });

    const auditActions = [
      'user.login', 'user.logout', 'user.register', 'user.profile.update',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'ai.message.created',
      'notification.preferences_updated', 'user.email_verify', 'user.email.change',
    ];
    for (let i = 0; i < 60; i++) {
      await tx.insert(schema.auditLog)
        .values({
          id: uuidv4(),
          userId: i % 3 === 0 ? adminId : userId,
          action: auditActions[i % auditActions.length]!,
          entityType: 'user',
          entityId: i % 3 === 0 ? adminId : userId,
          details: null,
          ipAddress: '127.0.0.1',
          userAgent: 'Mozilla/5.0',
          createdAt: daysAgo(i),
        });
    }

    // ─── Analytics Events (600, growth trend) ───────────
    const pages = ['/dashboard', '/usage', '/settings', '/api-keys', '/webhooks', '/analytics', '/notifications', '/audit-log'];
    const sources = ['direct', 'google', 'twitter', 'github', 'referral'];
    for (let i = 0; i < 600; i++) {
      // Weight towards recent dates for growth trend
      const maxDays = 90;
      const dayOffset = Math.floor(Math.pow(Math.random(), 1.5) * maxDays);
      // Cycle: session_start, page_view(s), session_end
      const posInSession = i % 3;
      const eventType = posInSession === 0 ? 'session_start' : posInSession === 2 ? 'session_end' : 'page_view';
      await tx.insert(schema.analyticsEvents)
        .values({
          id: uuidv4(),
          userId: i % 4 === 0 ? null : userId,
          eventType,
          pagePath: pages[i % pages.length]!,
          referrer: i % 5 === 0 ? 'https://google.com' : null,
          source: sources[i % sources.length]!,
          sessionId: `sess_${Math.floor(i / 3)}`,
          durationMs: eventType === 'session_end' ? Math.floor(Math.random() * 300000) + 5000 : Math.floor(Math.random() * 30000) + 1000,
          createdAt: daysAgo(dayOffset),
        });
    }
  });

  if (!process.env.SEED_PASSWORD) {
    logger.warn('Using default demo credentials. Set SEED_PASSWORD env var before deploying.');
  }
  logger.info('Seed data inserted: admin@example.com / demo@example.com (with full demo data)');
}

// CLI entrypoint: npm run db:seed
const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  import('./index')
    .then(async ({ closeDb, db }) => {
      try {
        await seedDatabase(db);
      } finally {
        await closeDb();
      }
    })
    .catch((err) => {
      logger.error({ err }, 'Seed failed');
      process.exitCode = 1;
    });
}
