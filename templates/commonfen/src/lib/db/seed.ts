import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';

const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!!';

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

function hoursAgo(n: number): string {
  const d = new Date();
  d.setTime(d.getTime() - n * 60 * 60 * 1000);
  return d.toISOString();
}

/** Extract hashtags from post content for the post_hashtags join table. */
function extractHashtags(content: string): string[] {
  const matches = content.matchAll(/(?<![/\w])#([A-Za-z][A-Za-z0-9_]{0,49})\b/g);
  return [...new Set([...matches].map((m) => m[1]!.toLowerCase()))];
}

export async function seedDatabase(db: AppDatabase): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    logger.warn('Refusing to seed in production. Set NODE_ENV=development or DEMO_MODE=true to seed.');
    return;
  }

  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'admin@example.com'))
    .limit(1);
  if (existing.length > 0) {
    logger.info('Seed skipped: admin@example.com already exists.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  // ─── User IDs ──────────────────────────────────────────
  const adminId   = uuidv4();
  const demoId    = uuidv4();
  const jordanId  = uuidv4();
  const samId     = uuidv4();
  const rileyId   = uuidv4();
  const caseyId   = uuidv4();
  const morganId  = uuidv4();
  const drewId    = uuidv4();

  await db.transaction(async (tx) => {
    // ─── Users ──────────────────────────────────────────
    await tx.insert(schema.users).values([
      {
        id: adminId,
        email: 'admin@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Alex Chen',
        bio: 'Commonfen admin. Building calm spaces for focused member conversations. #community #moderation',
        role: 'admin',
        profileVisibility: 'public',
        createdAt: daysAgo(120),
        updatedAt: daysAgo(5),
      },
      {
        id: demoId,
        email: 'demo@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Maya Patel',
        bio: 'Designer & developer. Sharing thoughts on UX, code, and community. #design #ux',
        role: 'user',
        profileVisibility: 'public',
        createdAt: daysAgo(90),
        updatedAt: daysAgo(1),
      },
      {
        id: jordanId,
        email: 'jordan@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Jordan Kim',
        bio: 'Community operator. Passionate about rituals, welcome flows, and member trust. #community #ops',
        role: 'user',
        profileVisibility: 'public',
        createdAt: daysAgo(85),
        updatedAt: daysAgo(3),
      },
      {
        id: samId,
        email: 'sam@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Sam Rivera',
        bio: 'Product manager turned indie hacker. Writing about building in public. #buildinpublic',
        role: 'user',
        profileVisibility: 'public',
        createdAt: daysAgo(80),
        updatedAt: daysAgo(2),
      },
      {
        id: rileyId,
        email: 'riley@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Riley Park',
        bio: 'Frontend dev who loves animation and design systems. #css #animation',
        role: 'user',
        profileVisibility: 'public',
        createdAt: daysAgo(75),
        updatedAt: daysAgo(4),
      },
      {
        id: caseyId,
        email: 'casey@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Casey Morgan',
        bio: 'DevOps & infrastructure. Kubernetes by day, garden by night.',
        role: 'user',
        profileVisibility: 'private',
        createdAt: daysAgo(70),
        updatedAt: daysAgo(10),
      },
      {
        id: morganId,
        email: 'morgan@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Morgan Lee',
        bio: 'AI researcher and hobbyist photographer. #ai #machinelearning',
        role: 'user',
        profileVisibility: 'public',
        createdAt: daysAgo(65),
        updatedAt: daysAgo(2),
      },
      {
        id: drewId,
        email: 'drew@example.com',
        emailVerified: true,
        passwordHash,
        name: 'Drew Santos',
        bio: 'Founder. Building a quieter home for member-led communities. #community',
        role: 'user',
        profileVisibility: 'public',
        createdAt: daysAgo(60),
        updatedAt: daysAgo(6),
      },
    ]);

    // Plans / subscriptions removed — Social / Community inherits the base minus billing
    // (spec §04_base-features: "Billing / Stripe | SaaS Starter only").

    // ─── Posts ──────────────────────────────────────────
    // Jordan's posts
    const p1 = uuidv4();
    const p2 = uuidv4();
    const p3 = uuidv4();
    // Sam's posts
    const p4 = uuidv4();
    const p5 = uuidv4();
    // Riley's posts
    const p6 = uuidv4();
    const p7 = uuidv4();
    // Morgan's posts
    const p8 = uuidv4();
    const p9 = uuidv4();
    // Drew's posts
    const p10 = uuidv4();
    // Demo user's posts
    const p11 = uuidv4();
    const p12 = uuidv4();
    const p13 = uuidv4();
    const p14 = uuidv4();
    // Admin's posts
    const p15 = uuidv4();

    const postRows: Array<{
      id: string; authorId: string; content: string;
      visibility: string; createdAt: string; updatedAt: string;
    }> = [
      {
        id: p1, authorId: jordanId,
        content: 'Just refreshed our welcome ritual for new members. Fewer prompts, clearer expectations, and a warmer first reply. #community #onboarding',
        visibility: 'public', createdAt: daysAgo(30), updatedAt: daysAgo(30),
      },
      {
        id: p2, authorId: jordanId,
        content: 'Hot take: a community rule only works if moderators can explain it in one sentence. Anything longer becomes enforcement theatre. #moderation #trust',
        visibility: 'public', createdAt: daysAgo(20), updatedAt: daysAgo(20),
      },
      {
        id: p3, authorId: jordanId,
        content: 'Working on a member handbook that turns scattered norms into a simple orientation path. First draft is almost ready for review. #community #ops',
        visibility: 'followers', createdAt: daysAgo(10), updatedAt: daysAgo(10),
      },
      {
        id: p4, authorId: samId,
        content: 'Month 3 of the private launch. Lessons: talk to members daily, keep rituals small, and do not optimize for vanity metrics. #community #launch',
        visibility: 'public', createdAt: daysAgo(25), updatedAt: daysAgo(25),
      },
      {
        id: p5, authorId: samId,
        content: 'The best product decisions I\'ve made were ones I almost didn\'t ship because they felt "too simple". Complexity is not a feature. #product #startup',
        visibility: 'public', createdAt: daysAgo(15), updatedAt: daysAgo(15),
      },
      {
        id: p6, authorId: rileyId,
        content: 'Small interaction details change the tone of a space. A softer empty state or clearer reply affordance can make members feel invited instead of inspected. #ux #community',
        visibility: 'public', createdAt: daysAgo(22), updatedAt: daysAgo(22),
      },
      {
        id: p7, authorId: rileyId,
        content: 'Design systems tip: never ship a component without documenting the "wrong" way to use it. Anti-patterns in docs save more time than examples. #design #ux #designsystems',
        visibility: 'public', createdAt: daysAgo(12), updatedAt: daysAgo(12),
      },
      {
        id: p8, authorId: morganId,
        content: 'Member search is more useful when it understands interests and rituals, not just names. Tagging the human way beats overcomplicated discovery. #community #search',
        visibility: 'public', createdAt: daysAgo(28), updatedAt: daysAgo(28),
      },
      {
        id: p9, authorId: morganId,
        content: 'Reminder that automation in community tools should be clearly labelled. Nothing breaks trust faster than pretending a bot is a person. #trust #community',
        visibility: 'public', createdAt: daysAgo(8), updatedAt: daysAgo(8),
      },
      {
        id: p10, authorId: drewId,
        content: 'We welcomed our first volunteer moderator last week. Giving someone stewardship over the space feels bigger than adding another feature. #moderation #community',
        visibility: 'public', createdAt: daysAgo(18), updatedAt: daysAgo(18),
      },
      {
        id: p11, authorId: demoId,
        content: 'Excited to be part of this community! I\'m Maya, I design and build things. Expect posts about UX, design systems, and the occasional hot take. #design #ux #community',
        visibility: 'public', createdAt: daysAgo(88), updatedAt: daysAgo(88),
      },
      {
        id: p12, authorId: demoId,
        content: 'UX principle I keep coming back to: if users need a tutorial, you\'ve already failed the first iteration. Simplicity isn\'t dumbing down, it\'s respect. #ux #design #product',
        visibility: 'public', createdAt: daysAgo(45), updatedAt: daysAgo(45),
      },
      {
        id: p13, authorId: demoId,
        content: 'Just published a simple member-introduction prompt for new cohorts. Happy to share the checklist if there is interest! #design #community #onboarding',
        visibility: 'public', createdAt: daysAgo(14), updatedAt: daysAgo(14),
      },
      {
        id: p14, authorId: demoId,
        content: 'Dark mode isn\'t just about aesthetics, it\'s about accessibility. But please, test it properly. white-on-charcoal contrast isn\'t a design decision, it\'s a cop-out. #design #accessibility #ux',
        visibility: 'public', createdAt: hoursAgo(6), updatedAt: hoursAgo(6),
      },
      {
        id: p15, authorId: adminId,
        content: 'Welcome to Commonfen! This platform is built for people who want a home for authentic conversations. No algorithmic pressure, no ads - just community. #community',
        visibility: 'public', createdAt: daysAgo(120), updatedAt: daysAgo(120),
      },
    ];

    await tx.insert(schema.posts).values(postRows);

    // ─── Post hashtags ───────────────────────────────────
    const hashtagRows: Array<{ postId: string; tag: string; createdAt: string }> = [];
    for (const p of postRows) {
      for (const tag of extractHashtags(p.content)) {
        hashtagRows.push({ postId: p.id, tag, createdAt: p.createdAt });
      }
    }
    if (hashtagRows.length > 0) {
      await tx.insert(schema.postHashtags).values(hashtagRows);
    }

    // ─── Follows ─────────────────────────────────────────
    const followRows = [
      { followerId: demoId,   followeeId: jordanId,  createdAt: daysAgo(85) },
      { followerId: demoId,   followeeId: samId,     createdAt: daysAgo(80) },
      { followerId: demoId,   followeeId: rileyId,   createdAt: daysAgo(74) },
      { followerId: demoId,   followeeId: morganId,  createdAt: daysAgo(60) },
      { followerId: demoId,   followeeId: adminId,   createdAt: daysAgo(88) },
      { followerId: jordanId, followeeId: demoId,    createdAt: daysAgo(84) },
      { followerId: jordanId, followeeId: samId,     createdAt: daysAgo(78) },
      { followerId: jordanId, followeeId: rileyId,   createdAt: daysAgo(70) },
      { followerId: samId,    followeeId: demoId,    createdAt: daysAgo(79) },
      { followerId: samId,    followeeId: jordanId,  createdAt: daysAgo(77) },
      { followerId: samId,    followeeId: drewId,    createdAt: daysAgo(55) },
      { followerId: rileyId,  followeeId: demoId,    createdAt: daysAgo(73) },
      { followerId: rileyId,  followeeId: jordanId,  createdAt: daysAgo(68) },
      { followerId: morganId, followeeId: demoId,    createdAt: daysAgo(59) },
      { followerId: morganId, followeeId: jordanId,  createdAt: daysAgo(58) },
      { followerId: drewId,   followeeId: samId,     createdAt: daysAgo(54) },
      { followerId: drewId,   followeeId: demoId,    createdAt: daysAgo(50) },
      { followerId: adminId,  followeeId: demoId,    createdAt: daysAgo(87) },
      { followerId: adminId,  followeeId: jordanId,  createdAt: daysAgo(110) },
    ];
    await tx.insert(schema.follows).values(followRows);

    // ─── Post likes ──────────────────────────────────────
    const likeRows = [
      { postId: p1,  userId: demoId,   createdAt: daysAgo(29) },
      { postId: p1,  userId: rileyId,  createdAt: daysAgo(29) },
      { postId: p1,  userId: samId,    createdAt: daysAgo(28) },
      { postId: p1,  userId: morganId, createdAt: daysAgo(28) },
      { postId: p2,  userId: demoId,   createdAt: daysAgo(19) },
      { postId: p2,  userId: rileyId,  createdAt: daysAgo(19) },
      { postId: p4,  userId: demoId,   createdAt: daysAgo(24) },
      { postId: p4,  userId: jordanId, createdAt: daysAgo(24) },
      { postId: p4,  userId: drewId,   createdAt: daysAgo(23) },
      { postId: p5,  userId: demoId,   createdAt: daysAgo(14) },
      { postId: p6,  userId: demoId,   createdAt: daysAgo(21) },
      { postId: p6,  userId: jordanId, createdAt: daysAgo(21) },
      { postId: p7,  userId: demoId,   createdAt: daysAgo(11) },
      { postId: p7,  userId: samId,    createdAt: daysAgo(11) },
      { postId: p8,  userId: demoId,   createdAt: daysAgo(27) },
      { postId: p8,  userId: jordanId, createdAt: daysAgo(27) },
      { postId: p9,  userId: demoId,   createdAt: daysAgo(7) },
      { postId: p11, userId: jordanId, createdAt: daysAgo(87) },
      { postId: p11, userId: samId,    createdAt: daysAgo(87) },
      { postId: p11, userId: adminId,  createdAt: daysAgo(87) },
      { postId: p12, userId: jordanId, createdAt: daysAgo(44) },
      { postId: p12, userId: rileyId,  createdAt: daysAgo(44) },
      { postId: p12, userId: samId,    createdAt: daysAgo(43) },
      { postId: p12, userId: morganId, createdAt: daysAgo(43) },
      { postId: p13, userId: jordanId, createdAt: daysAgo(13) },
      { postId: p13, userId: rileyId,  createdAt: daysAgo(13) },
      { postId: p14, userId: rileyId,  createdAt: hoursAgo(5) },
      { postId: p15, userId: demoId,   createdAt: daysAgo(88) },
      { postId: p15, userId: jordanId, createdAt: daysAgo(115) },
      { postId: p15, userId: samId,    createdAt: daysAgo(115) },
    ];
    await tx.insert(schema.postLikes).values(likeRows);

    // ─── Comments ────────────────────────────────────────
    const c1 = uuidv4();
    const c2 = uuidv4();
    const c3 = uuidv4();
    const c4 = uuidv4();
    const c5 = uuidv4();
    const c6 = uuidv4();
    const c7 = uuidv4();

    await tx.insert(schema.comments).values([
      {
        id: c1, postId: p1, authorId: demoId, parentId: null,
        content: 'This is exactly what I needed. The API is so clean, especially the discriminated union types. 🙌',
        createdAt: daysAgo(29), updatedAt: daysAgo(29),
      },
      {
        id: c2, postId: p1, authorId: jordanId, parentId: c1,
        content: 'Thanks @Maya Patel! That was the hardest part to design, happy it clicks.',
        createdAt: daysAgo(29), updatedAt: daysAgo(29),
      },
      {
        id: c3, postId: p2, authorId: rileyId, parentId: null,
        content: 'Hard agree. The confidence to refactor comes from the type checker, not from willpower.',
        createdAt: daysAgo(19), updatedAt: daysAgo(19),
      },
      {
        id: c4, postId: p4, authorId: demoId, parentId: null,
        content: 'Love this launch note. What has been the most useful feedback loop so far?',
        createdAt: daysAgo(24), updatedAt: daysAgo(24),
      },
      {
        id: c5, postId: p4, authorId: samId, parentId: c4,
        content: 'Honestly? Posting here. Building in public brings in curious early adopters who actually give feedback.',
        createdAt: daysAgo(24), updatedAt: daysAgo(24),
      },
      {
        id: c6, postId: p12, authorId: jordanId, parentId: null,
        content: 'This is a great UX principle. I\'d add: if the tutorial IS needed, it should be embedded in the product, not a PDF. @Maya Patel',
        createdAt: daysAgo(44), updatedAt: daysAgo(44),
      },
      {
        id: c7, postId: p14, authorId: rileyId, parentId: null,
        content: 'Amen. Dark mode done right requires a real design system, not just color inversion. #design #accessibility',
        createdAt: hoursAgo(4), updatedAt: hoursAgo(4),
      },
    ]);

    // ─── Post bookmarks ──────────────────────────────────
    await tx.insert(schema.postBookmarks).values([
      { postId: p1,  userId: demoId,   createdAt: daysAgo(28) },
      { postId: p6,  userId: demoId,   createdAt: daysAgo(20) },
      { postId: p7,  userId: demoId,   createdAt: daysAgo(11) },
      { postId: p8,  userId: demoId,   createdAt: daysAgo(27) },
      { postId: p5,  userId: jordanId, createdAt: daysAgo(13) },
      { postId: p12, userId: jordanId, createdAt: daysAgo(43) },
      { postId: p4,  userId: rileyId,  createdAt: daysAgo(22) },
    ]);

    // ─── Notification preferences (social types) ─────────
    const socialTypes = [
      'social_follow',
      'social_like',
      'social_comment',
      'social_reply',
      'social_mention',
      'social_repost',
    ];
    const now = new Date().toISOString();
    for (const userId of [demoId, jordanId, samId, rileyId, morganId, drewId]) {
      for (const type of socialTypes) {
        await tx.insert(schema.notificationPreferences).values({
          id: uuidv4(),
          userId,
          notificationType: type,
          emailEnabled: true,
          inAppEnabled: true,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    // ─── In-app notifications for demo user ──────────────
    await tx.insert(schema.notifications).values([
      {
        id: uuidv4(), userId: demoId, type: 'social_follow',
        title: 'Jordan Kim followed you', body: null, actionUrl: `/users/${jordanId}`,
        readAt: daysAgo(83), createdAt: daysAgo(84),
      },
      {
        id: uuidv4(), userId: demoId, type: 'social_follow',
        title: 'Sam Rivera followed you', body: null, actionUrl: `/users/${samId}`,
        readAt: daysAgo(78), createdAt: daysAgo(79),
      },
      {
        id: uuidv4(), userId: demoId, type: 'social_like',
        title: 'Jordan Kim liked your post', body: 'UX principle I keep coming back to...', actionUrl: `/posts/${p12}`,
        readAt: daysAgo(43), createdAt: daysAgo(44),
      },
      {
        id: uuidv4(), userId: demoId, type: 'social_comment',
        title: 'Jordan Kim commented on your post', body: 'This is a great UX principle...', actionUrl: `/posts/${p12}`,
        readAt: daysAgo(43), createdAt: daysAgo(44),
      },
      {
        id: uuidv4(), userId: demoId, type: 'social_like',
        title: 'Riley Park liked your post', body: 'Dark mode isn\'t just about aesthetics...', actionUrl: `/posts/${p14}`,
        readAt: null, createdAt: hoursAgo(4),
      },
      {
        id: uuidv4(), userId: demoId, type: 'social_comment',
        title: 'Riley Park commented on your post', body: 'Amen. Dark mode done right...', actionUrl: `/posts/${p14}`,
        readAt: null, createdAt: hoursAgo(3),
      },
      {
        id: uuidv4(), userId: demoId, type: 'social_follow',
        title: 'Riley Park followed you', body: null, actionUrl: `/users/${rileyId}`,
        readAt: null, createdAt: daysAgo(73),
      },
    ]);

    // ─── Audit log (social actions) ──────────────────────
    const auditActions = [
      { userId: demoId,    action: 'user.register',         entityType: 'user',    entityId: demoId    },
      { userId: demoId,    action: 'user.profile.update',   entityType: 'user',    entityId: demoId    },
      { userId: demoId,    action: 'user.email.change',     entityType: 'user',    entityId: demoId    },
      { userId: demoId,    action: 'post.create',           entityType: 'post',    entityId: p11       },
      { userId: demoId,    action: 'post.create',           entityType: 'post',    entityId: p12       },
      { userId: demoId,    action: 'post.create',           entityType: 'post',    entityId: p13       },
      { userId: jordanId,  action: 'user.register',         entityType: 'user',    entityId: jordanId  },
      { userId: jordanId,  action: 'post.create',           entityType: 'post',    entityId: p1        },
      { userId: adminId,   action: 'user.register',         entityType: 'user',    entityId: adminId   },
      { userId: adminId,   action: 'post.create',           entityType: 'post',    entityId: p15       },
    ];
    for (let i = 0; i < auditActions.length; i++) {
      const a = auditActions[i]!;
      await tx.insert(schema.auditLog).values({
        id: uuidv4(),
        userId: a.userId,
        action: a.action,
        entityType: a.entityType,
        entityId: a.entityId,
        details: null,
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        createdAt: daysAgo(auditActions.length - i),
      });
    }
  });

  if (!process.env.SEED_PASSWORD) {
    logger.warn('Using default demo credentials. Set SEED_PASSWORD env var before deploying.');
  }
  logger.info('Seed data inserted: admin@example.com / demo@example.com (with full demo data)');
}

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
