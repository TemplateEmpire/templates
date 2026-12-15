import { describe, it, expect } from 'vitest';
import { acceptInviteSchema, loginSchema, passwordSchema } from '@/validators/auth.schema';

describe('loginSchema', () => {
  it('accepts valid credentials', async () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'any-password',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty password', async () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('acceptInviteSchema', () => {
  it('accepts a token and strong password', async () => {
    const result = acceptInviteSchema.safeParse({
      token: 'invite-token',
      password: 'ValidP@ssw0rd!',
    });
    expect(result.success).toBe(true);
  });

  it('rejects weak passwords', async () => {
    const result = acceptInviteSchema.safeParse({
      token: 'invite-token',
      password: 'weak',
    });
    expect(result.success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('requires min 12 chars, uppercase, lowercase, number, symbol', async () => {
    expect(passwordSchema.safeParse('short').success).toBe(false);
    expect(passwordSchema.safeParse('alllowercase1!').success).toBe(false);
    expect(passwordSchema.safeParse('ALLUPPERCASE1!').success).toBe(false);
    expect(passwordSchema.safeParse('NoNumbers!!!!').success).toBe(false);
    expect(passwordSchema.safeParse('NoSymbols1234A').success).toBe(false);
    expect(passwordSchema.safeParse('ValidP@ssw0rd!').success).toBe(true);
  });
});
