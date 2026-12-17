import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema, passwordSchema } from '@/validators/auth.schema';

describe('registerSchema', () => {
  it('accepts valid input', async () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'SecureP@ss123!',
      name: 'Test User',
    });
    expect(result.success).toBe(true);
  });

  it('rejects weak password', async () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'weak',
      name: 'Test',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid email', async () => {
    const result = registerSchema.safeParse({
      email: 'not-an-email',
      password: 'SecureP@ss123!',
      name: 'Test',
    });
    expect(result.success).toBe(false);
  });
});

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
