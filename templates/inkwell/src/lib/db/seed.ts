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

    const eventTypes = ['invoice.paid', 'subscription.updated', 'subscription.cancelled', 'api_key.created', 'api_key.revoked'];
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
    const notifTypes = ['billing', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      billing: ['Invoice paid', 'Plan upgraded', 'Payment method expiring', 'Usage limit approaching', 'Subscription renewed'],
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
    const auditActions = [
      'user.login', 'user.logout', 'user.register', 'user.profile.update',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'subscription.updated',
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
    const pages = ['/dashboard', '/billing', '/settings', '/api-keys', '/webhooks', '/analytics', '/notifications', '/audit-log'];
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

    // CMS demo content (Blog / CMS)
    const strategyCategoryId = uuidv4();
    const workflowCategoryId = uuidv4();
    const cmsTagId = uuidv4();
    const publishingTagId = uuidv4();
    const analyticsTagId = uuidv4();
    const editorialSystemsPostId = uuidv4();
    const contentAnalyticsPostId = uuidv4();
    const draftPostId = uuidv4();
    const aboutPageId = uuidv4();
    const contactPageId = uuidv4();

    await tx.insert(schema.cmsCategories).values([
      {
        id: strategyCategoryId,
        parentId: null,
        name: 'Strategy',
        slug: 'strategy',
        description: 'Editorial strategy and content operations.',
        createdAt: daysAgo(20),
        updatedAt: daysAgo(2),
      },
      {
        id: workflowCategoryId,
        parentId: strategyCategoryId,
        name: 'Workflow',
        slug: 'workflow',
        description: 'Publishing workflows, reviews, and production notes.',
        createdAt: daysAgo(18),
        updatedAt: daysAgo(3),
      },
    ]);

    await tx.insert(schema.cmsTags).values([
      { id: cmsTagId, name: 'CMS', slug: 'cms', createdAt: daysAgo(20), updatedAt: daysAgo(2) },
      { id: publishingTagId, name: 'Publishing', slug: 'publishing', createdAt: daysAgo(20), updatedAt: daysAgo(2) },
      { id: analyticsTagId, name: 'Analytics', slug: 'analytics', createdAt: daysAgo(20), updatedAt: daysAgo(2) },
    ]);

    await tx.insert(schema.cmsPosts).values([
      {
        id: editorialSystemsPostId,
        type: 'post',
        authorId: adminId,
        categoryId: strategyCategoryId,
        featuredImageUploadId: null,
        title: 'Editorial Systems for Product Teams',
        slug: 'editorial-systems-for-product-teams',
        excerpt: 'A practical look at structuring content once and publishing it across channels.',
        bodyMarkdown: [
          '# Editorial Systems for Product Teams',
          '',
          'Structured content works best when authors can focus on meaning while the system handles presentation.',
          '',
          '## Content model',
          '',
          'Categories keep the archive navigable. Tags let editors connect related ideas across the site.',
          '',
          '## Publishing workflow',
          '',
          '- Draft the article',
          '- Preview the public reader',
          '- Publish when the metadata is ready',
        ].join('\n'),
        bodyHtml: null,
        status: 'published',
        seoTitle: 'Editorial Systems for Product Teams',
        seoDescription: 'Structure content once and publish it across channels with Inkwell.',
        canonicalUrl: null,
        ogImageUploadId: null,
        readingTimeMinutes: 2,
        tableOfContents: [
          { level: 1, text: 'Editorial Systems for Product Teams', slug: 'editorial-systems-for-product-teams' },
          { level: 2, text: 'Content model', slug: 'content-model' },
          { level: 2, text: 'Publishing workflow', slug: 'publishing-workflow' },
        ],
        scheduledAt: daysAgo(10),
        publishedAt: daysAgo(10),
        archivedAt: null,
        createdAt: daysAgo(14),
        updatedAt: daysAgo(2),
      },
      {
        id: contentAnalyticsPostId,
        type: 'post',
        authorId: adminId,
        categoryId: workflowCategoryId,
        featuredImageUploadId: null,
        title: 'Reading Signals That Editors Can Use',
        slug: 'reading-signals-that-editors-can-use',
        excerpt: 'Use page views, category momentum, and comment queues to guide editorial work.',
        bodyMarkdown: [
          '# Reading Signals That Editors Can Use',
          '',
          'The content analytics dashboard is intentionally small: total views, popular posts, top categories, and views over time.',
          '',
          '## What to watch',
          '',
          'Treat analytics as an editorial signal, not an autopilot.',
        ].join('\n'),
        bodyHtml: null,
        status: 'published',
        seoTitle: 'Reading Signals That Editors Can Use',
        seoDescription: 'A short guide to using Inkwell content analytics.',
        canonicalUrl: null,
        ogImageUploadId: null,
        readingTimeMinutes: 1,
        tableOfContents: [
          { level: 1, text: 'Reading Signals That Editors Can Use', slug: 'reading-signals-that-editors-can-use' },
          { level: 2, text: 'What to watch', slug: 'what-to-watch' },
        ],
        scheduledAt: daysAgo(5),
        publishedAt: daysAgo(5),
        archivedAt: null,
        createdAt: daysAgo(7),
        updatedAt: daysAgo(1),
      },
      {
        id: draftPostId,
        type: 'post',
        authorId: adminId,
        categoryId: workflowCategoryId,
        featuredImageUploadId: null,
        title: 'Draft: Launch Checklist',
        slug: 'draft-launch-checklist',
        excerpt: 'A draft article developers can edit in the CMS.',
        bodyMarkdown: '# Draft: Launch Checklist\n\nThis draft stays unpublished for the admin studio demo.',
        bodyHtml: null,
        status: 'draft',
        seoTitle: null,
        seoDescription: null,
        canonicalUrl: null,
        ogImageUploadId: null,
        readingTimeMinutes: 1,
        tableOfContents: [{ level: 1, text: 'Draft: Launch Checklist', slug: 'draft-launch-checklist' }],
        scheduledAt: null,
        publishedAt: null,
        archivedAt: null,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      {
        id: aboutPageId,
        type: 'page',
        authorId: adminId,
        categoryId: null,
        featuredImageUploadId: null,
        title: 'About Inkwell',
        slug: 'about',
        excerpt: 'A database-backed static page developers can edit in the CMS.',
        bodyMarkdown: [
          '# About Inkwell',
          '',
          'This page is stored in PostgreSQL and rendered through the public CMS page route.',
          '',
          '## Edit this page',
          '',
          'Sign in as an admin, open the content studio, and update this page like any other content entry.',
        ].join('\n'),
        bodyHtml: null,
        status: 'published',
        seoTitle: 'About Inkwell',
        seoDescription: 'A database-backed About page for the Inkwell CMS starter.',
        canonicalUrl: null,
        ogImageUploadId: null,
        readingTimeMinutes: 1,
        tableOfContents: [
          { level: 1, text: 'About Inkwell', slug: 'about-inkwell' },
          { level: 2, text: 'Edit this page', slug: 'edit-this-page' },
        ],
        scheduledAt: daysAgo(6),
        publishedAt: daysAgo(6),
        archivedAt: null,
        createdAt: daysAgo(8),
        updatedAt: daysAgo(1),
      },
      {
        id: contactPageId,
        type: 'page',
        authorId: adminId,
        categoryId: null,
        featuredImageUploadId: null,
        title: 'Contact',
        slug: 'contact',
        excerpt: 'A CMS-managed contact page for editorial teams.',
        bodyMarkdown: '# Contact\n\nReplace this with your real support, editorial, and press contact details.',
        bodyHtml: null,
        status: 'published',
        seoTitle: 'Contact',
        seoDescription: 'Contact details for the Inkwell CMS starter.',
        canonicalUrl: null,
        ogImageUploadId: null,
        readingTimeMinutes: 1,
        tableOfContents: [{ level: 1, text: 'Contact', slug: 'contact' }],
        scheduledAt: daysAgo(6),
        publishedAt: daysAgo(6),
        archivedAt: null,
        createdAt: daysAgo(8),
        updatedAt: daysAgo(1),
      },
    ]);

    await tx.insert(schema.cmsPostTags).values([
      { postId: editorialSystemsPostId, tagId: cmsTagId },
      { postId: editorialSystemsPostId, tagId: publishingTagId },
      { postId: contentAnalyticsPostId, tagId: analyticsTagId },
      { postId: contentAnalyticsPostId, tagId: publishingTagId },
      { postId: draftPostId, tagId: cmsTagId },
    ]);

    await tx.insert(schema.cmsPostRevisions).values({
      id: uuidv4(),
      postId: editorialSystemsPostId,
      editorId: adminId,
      version: 1,
      title: 'Editorial Systems for Teams',
      slug: 'editorial-systems-for-teams',
      bodyMarkdown: '# Editorial Systems for Teams\n\nOriginal draft.',
      bodyHtml: null,
      status: 'draft',
      snapshot: { reason: 'Seeded revision history demo' },
      createdAt: daysAgo(13),
    });

    await tx.insert(schema.cmsComments).values([
      {
        id: uuidv4(),
        postId: editorialSystemsPostId,
        userId,
        displayName: 'Demo Reader',
        emailHash: createHash('sha256').update('reader@example.com').digest('hex'),
        body: 'This gives me a clear starting point for content operations.',
        status: 'approved',
        moderatedBy: adminId,
        moderatedAt: daysAgo(8),
        createdAt: daysAgo(9),
        updatedAt: daysAgo(8),
      },
      {
        id: uuidv4(),
        postId: contentAnalyticsPostId,
        userId: null,
        displayName: 'Awaiting Review',
        emailHash: createHash('sha256').update('pending@example.com').digest('hex'),
        body: 'Can you share more about category-level reporting?',
        status: 'pending',
        moderatedBy: null,
        moderatedAt: null,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
    ]);

    const viewPostIds = [editorialSystemsPostId, editorialSystemsPostId, editorialSystemsPostId, contentAnalyticsPostId];
    for (let i = 0; i < 48; i++) {
      await tx.insert(schema.cmsPostViews).values({
        id: uuidv4(),
        postId: viewPostIds[i % viewPostIds.length]!,
        sessionIdHash: createHash('sha256').update(`cms-session-${i}`).digest('hex'),
        referrer: i % 3 === 0 ? 'https://example.com/newsletter' : null,
        userAgentHash: createHash('sha256').update(`cms-user-agent-${i}`).digest('hex'),
        viewedAt: daysAgo(i % 14),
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
    .catch((err: unknown) => {
      logger.error({ err }, 'Seed failed');
      process.exit(1);
    });
}
