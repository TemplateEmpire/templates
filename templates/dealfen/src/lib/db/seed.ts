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

    const eventTypes = ['crm.deal.created', 'crm.deal.updated', 'crm.email.sent', 'api_key.created', 'api_key.revoked'];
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
    const notifTypes = ['crm', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      crm: ['Deal moved', 'Task due', 'Contact replied', 'Pipeline forecast changed', 'Email sequence sent'],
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

    // ─── CRM demo workspace ─────────────────────────────
    for (const crmUserId of [userId, adminId]) {
      const companyRows = [
        { id: uuidv4(), name: 'Northstar Analytics', domain: 'northstar.example', industry: 'Data', notes: 'Expanding sales ops team.' },
        { id: uuidv4(), name: 'Harbor Field Labs', domain: 'harborlabs.example', industry: 'Logistics', notes: 'Needs rollout before Q3.' },
        { id: uuidv4(), name: 'Kestrel Works', domain: 'kestrel.example', industry: 'Manufacturing', notes: 'Executive sponsor engaged.' },
        { id: uuidv4(), name: 'Morrow Capital', domain: 'morrow.example', industry: 'Finance', notes: 'Security review in progress.' },
      ];
      await tx.insert(schema.crmCompanies).values(companyRows.map((company) => ({
        ...company,
        userId: crmUserId,
        createdAt: daysAgo(25),
        updatedAt: now,
      })));

      const contactRows = [
        { id: uuidv4(), companyId: companyRows[0]!.id, firstName: 'Maya', lastName: 'Chen', email: 'maya.chen@example.com', phone: '+1 555 0101', role: 'VP Revenue', tags: ['decision-maker', 'forecast'] },
        { id: uuidv4(), companyId: companyRows[1]!.id, firstName: 'Owen', lastName: 'Parker', email: 'owen.parker@example.com', phone: '+1 555 0102', role: 'Operations Director', tags: ['renewal', 'ops'] },
        { id: uuidv4(), companyId: companyRows[2]!.id, firstName: 'Ari', lastName: 'Stone', email: 'ari.stone@example.com', phone: '+1 555 0103', role: 'CFO', tags: ['budget-owner'] },
        { id: uuidv4(), companyId: companyRows[3]!.id, firstName: 'Leah', lastName: 'Grant', email: 'leah.grant@example.com', phone: '+1 555 0104', role: 'Security Lead', tags: ['security', 'legal'] },
      ];
      await tx.insert(schema.crmContacts).values(contactRows.map((contact, index) => ({
        ...contact,
        userId: crmUserId,
        notes: 'Seeded CRM contact with linked deal and timeline history.',
        lastContactedAt: daysAgo(index + 1),
        createdAt: daysAgo(20 - index),
        updatedAt: now,
      })));

      const salesPipelineId = uuidv4();
      const renewalsPipelineId = uuidv4();
      await tx.insert(schema.crmPipelines).values([
        { id: salesPipelineId, userId: crmUserId, name: 'New business', isDefault: true, createdAt: now, updatedAt: now },
        { id: renewalsPipelineId, userId: crmUserId, name: 'Renewals', isDefault: false, createdAt: now, updatedAt: now },
      ]);

      const stageRows = [
        { id: uuidv4(), pipelineId: salesPipelineId, name: 'Qualified', position: 1, probability: 20 },
        { id: uuidv4(), pipelineId: salesPipelineId, name: 'Discovery', position: 2, probability: 35 },
        { id: uuidv4(), pipelineId: salesPipelineId, name: 'Proposal', position: 3, probability: 60 },
        { id: uuidv4(), pipelineId: salesPipelineId, name: 'Negotiation', position: 4, probability: 80 },
        { id: uuidv4(), pipelineId: salesPipelineId, name: 'Closed', position: 5, probability: 100 },
        { id: uuidv4(), pipelineId: renewalsPipelineId, name: 'At risk', position: 1, probability: 40 },
      ];
      await tx.insert(schema.crmPipelineStages).values(stageRows.map((stage) => ({
        ...stage,
        createdAt: now,
        updatedAt: now,
      })));

      const dealRows = [
        { id: uuidv4(), companyId: companyRows[0]!.id, contactId: contactRows[0]!.id, stageId: stageRows[0]!.id, title: 'Northstar forecasting rollout', valueCents: 4200000, closeIn: 18, status: 'open' },
        { id: uuidv4(), companyId: companyRows[1]!.id, contactId: contactRows[1]!.id, stageId: stageRows[1]!.id, title: 'Harbor field ops CRM', valueCents: 6800000, closeIn: 28, status: 'open' },
        { id: uuidv4(), companyId: companyRows[2]!.id, contactId: contactRows[2]!.id, stageId: stageRows[2]!.id, title: 'Kestrel sales command centre', valueCents: 9500000, closeIn: 42, status: 'open' },
        { id: uuidv4(), companyId: companyRows[3]!.id, contactId: contactRows[3]!.id, stageId: stageRows[3]!.id, title: 'Morrow compliance CRM', valueCents: 12500000, closeIn: 55, status: 'open' },
        { id: uuidv4(), companyId: companyRows[0]!.id, contactId: contactRows[0]!.id, stageId: stageRows[4]!.id, title: 'Northstar pilot expansion', valueCents: 3100000, closeIn: -10, status: 'won' },
      ];
      await tx.insert(schema.crmDeals).values(dealRows.map((deal) => ({
        id: deal.id,
        userId: crmUserId,
        companyId: deal.companyId,
        contactId: deal.contactId,
        pipelineId: salesPipelineId,
        stageId: deal.stageId,
        title: deal.title,
        valueCents: deal.valueCents,
        currency: 'usd',
        expectedCloseDate: daysAgo(-deal.closeIn),
        status: deal.status,
        createdAt: daysAgo(14),
        updatedAt: now,
      })));

      await tx.insert(schema.crmActivities).values([
        { id: uuidv4(), userId: crmUserId, contactId: contactRows[0]!.id, companyId: companyRows[0]!.id, dealId: dealRows[0]!.id, type: 'call', title: 'Discovery call completed', notes: 'Budget confirmed; asked for forecast sample.', activityAt: daysAgo(2), durationMinutes: 38, createdAt: daysAgo(2) },
        { id: uuidv4(), userId: crmUserId, contactId: contactRows[1]!.id, companyId: companyRows[1]!.id, dealId: dealRows[1]!.id, type: 'meeting', title: 'Ops workflow review', notes: 'Needs pipeline view for field managers.', activityAt: daysAgo(4), durationMinutes: 52, createdAt: daysAgo(4) },
        { id: uuidv4(), userId: crmUserId, contactId: contactRows[3]!.id, companyId: companyRows[3]!.id, dealId: dealRows[3]!.id, type: 'email', title: 'Security questionnaire sent', notes: 'Waiting on SOC2 appendix.', activityAt: daysAgo(1), durationMinutes: null, createdAt: daysAgo(1) },
      ]);

      await tx.insert(schema.crmTasks).values([
        { id: uuidv4(), userId: crmUserId, contactId: contactRows[0]!.id, dealId: dealRows[0]!.id, title: 'Send weighted forecast worksheet', dueAt: daysAgo(-1), status: 'open', priority: 'high', createdAt: now, updatedAt: now },
        { id: uuidv4(), userId: crmUserId, contactId: contactRows[2]!.id, dealId: dealRows[2]!.id, title: 'Follow up on procurement timeline', dueAt: daysAgo(1), status: 'open', priority: 'normal', createdAt: now, updatedAt: now },
        { id: uuidv4(), userId: crmUserId, contactId: contactRows[3]!.id, dealId: dealRows[3]!.id, title: 'Book security review', dueAt: daysAgo(-3), status: 'open', priority: 'high', createdAt: now, updatedAt: now },
      ]);

      const templateId = uuidv4();
      await tx.insert(schema.crmEmailTemplates).values({
        id: templateId,
        userId: crmUserId,
        title: 'Post-demo follow-up',
        subject: 'Next steps after {{company}} demo',
        body: 'Hi {{firstName}}, here are the agreed next steps for {{dealTitle}}.',
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(schema.crmEmailEvents).values({
        id: uuidv4(),
        userId: crmUserId,
        contactId: contactRows[0]!.id,
        dealId: dealRows[0]!.id,
        templateId,
        subject: 'Next steps after Northstar demo',
        status: 'opened',
        sentAt: daysAgo(2),
        openedAt: daysAgo(1),
      });
    }

    // ─── Audit Log (60 entries) ─────────────────────────
    const auditActions = [
      'user.login', 'user.logout', 'user.register', 'user.profile.update',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'crm.deal.updated',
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
    const pages = ['/dashboard', '/crm', '/settings', '/api-keys', '/webhooks', '/analytics', '/notifications', '/audit-log'];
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
