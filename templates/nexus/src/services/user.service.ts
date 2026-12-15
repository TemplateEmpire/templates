import { eq, and, ne } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { NotFoundError, AppError } from '@/lib/errors';
import type { UpdateProfileInput } from '@/validators/user.schema';

const PG_UNIQUE_VIOLATION = '23505';

function isUniqueConstraintError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const candidate = err as { code?: string; cause?: { code?: string } };
  return candidate.code === PG_UNIQUE_VIOLATION || candidate.cause?.code === PG_UNIQUE_VIOLATION;
}

export interface UserProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  role: string;
  hasPassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getProfile(userId: string): Promise<UserProfile> {
  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      emailVerified: users.emailVerified,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      role: users.role,
      passwordHash: users.passwordHash,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!row) {
    throw new NotFoundError('User', userId);
  }

  const { passwordHash, ...profile } = row;
  return { ...profile, hasPassword: passwordHash !== null };
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
  const now = new Date().toISOString();
  const updates: Record<string, unknown> = { updatedAt: now };

  if (input.name !== undefined) updates.name = input.name;
  if (input.bio !== undefined) updates.bio = input.bio;
  if (input.email !== undefined) {
    const [current] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!current) {
      throw new NotFoundError('User', userId);
    }

    if (input.email !== current.email) {
      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.email, input.email), ne(users.id, userId)))
        .limit(1);

      if (existing) {
        throw new AppError('EMAIL_EXISTS', 'Email is already in use', 409);
      }

      updates.email = input.email;
      updates.emailVerified = false;
    }
  }

  let result: { id: string }[];
  try {
    result = await db.update(users)
      .set(updates)
      .where(eq(users.id, userId))
      .returning({ id: users.id });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new AppError('EMAIL_EXISTS', 'Email is already in use', 409);
    }
    throw err;
  }

  if (result.length === 0) {
    throw new NotFoundError('User', userId);
  }

  return getProfile(userId);
}

