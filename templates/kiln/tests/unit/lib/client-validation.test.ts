import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateRequired,
} from '@/lib/client-validation';

describe('client validation helpers', () => {
  it('validates required text with a field-specific message', () => {
    expect(validateRequired('', 'Name')).toBe('Name is required');
    expect(validateRequired('  Ada  ', 'Name')).toBeNull();
  });

  it('validates email shape for real-time auth forms', () => {
    expect(validateEmail('')).toBe('Email is required');
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address');
    expect(validateEmail('developer@example.com')).toBeNull();
  });

  it('validates password strength using the shared password policy', () => {
    expect(validatePassword('short')).toBe('Password must be at least 12 characters');
    expect(validatePassword('Password12345!')).toBe('This password is too common -- please choose a stronger one');
    expect(validatePassword('long passphrase with spaces')).toBeNull();
  });

  it('validates password confirmation in real time', () => {
    expect(validatePasswordConfirmation('SecureP@ss123!', '')).toBe('Confirm your new password');
    expect(validatePasswordConfirmation('SecureP@ss123!', 'DifferentP@ss123!')).toBe('Passwords do not match');
    expect(validatePasswordConfirmation('SecureP@ss123!', 'SecureP@ss123!')).toBeNull();
  });
});
