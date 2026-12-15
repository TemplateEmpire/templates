import { describe, it, expect } from 'vitest';
import { changePasswordSchema, registerSchema, loginSchema, passwordSchema } from '@/validators/auth.schema';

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
  it('requires min 12 chars and blocks common passwords', async () => {
    expect(passwordSchema.safeParse('short').success).toBe(false);
    expect(passwordSchema.safeParse('password12345').success).toBe(false);
    expect(passwordSchema.safeParse('aaaaaaaaaaaa').success).toBe(false);
    expect(passwordSchema.safeParse('long passphrase with spaces').success).toBe(true);
  });
});

describe('changePasswordSchema', () => {
  it('allows passwordless accounts to set their first password', () => {
    const result = changePasswordSchema.safeParse({
      newPassword: 'FirstSecureP@ss123!',
    });

    expect(result.success).toBe(true);
  });

  it('allows password accounts to include their current password', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'CurrentP@ss123!',
      newPassword: 'NextSecureP@ss456!',
    });

    expect(result.success).toBe(true);
  });
});
