import { v4 as uuidv4 } from 'uuid';
import type { AppDatabase } from '@/lib/db';
import * as schema from '@/lib/db/schema';
import { hashPassword, hashToken } from '@/lib/auth/hash';

interface TestUserInput {
  id?: string;
  email: string;
  password?: string;
  name: string;
  role?: string;
  status?: string;
}

export async function insertTestUser(db: AppDatabase, input: TestUserInput): Promise<string> {
  const now = new Date().toISOString();
  const id = input.id ?? uuidv4();

  await db.insert(schema.users).values({
    id,
    email: input.email,
    emailVerified: true,
    passwordHash: input.password ? await hashPassword(input.password) : null,
    name: input.name,
    role: input.role ?? 'user',
    status: input.status ?? 'active',
    createdAt: now,
    updatedAt: now,
  });

  return id;
}

export async function insertTestSession(db: AppDatabase, userId: string): Promise<void> {
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  await db.insert(schema.sessions).values({
    id: uuidv4(),
    userId,
    tokenHash: hashToken(uuidv4()),
    expiresAt,
    createdAt: now,
  });
}
