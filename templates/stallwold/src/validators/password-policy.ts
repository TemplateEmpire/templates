import { isCommonPassword } from './common-passwords';

export const PASSWORD_POLICY_MESSAGES = {
  minLength: 'Password must be at least 12 characters',
  uppercase: 'Password must contain an uppercase letter',
  lowercase: 'Password must contain a lowercase letter',
  number: 'Password must contain a number',
  symbol: 'Password must contain a special character',
  common: 'This password is too common -- please choose a stronger one',
} as const;

export const PASSWORD_POLICY_PATTERNS = {
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /[0-9]/,
  symbol: /[^A-Za-z0-9]/,
} as const;

export function validatePasswordPolicy(value: string): string | null {
  if (value.length < 12) return PASSWORD_POLICY_MESSAGES.minLength;
  if (!PASSWORD_POLICY_PATTERNS.uppercase.test(value)) return PASSWORD_POLICY_MESSAGES.uppercase;
  if (!PASSWORD_POLICY_PATTERNS.lowercase.test(value)) return PASSWORD_POLICY_MESSAGES.lowercase;
  if (!PASSWORD_POLICY_PATTERNS.number.test(value)) return PASSWORD_POLICY_MESSAGES.number;
  if (!PASSWORD_POLICY_PATTERNS.symbol.test(value)) return PASSWORD_POLICY_MESSAGES.symbol;
  if (isCommonPassword(value)) return PASSWORD_POLICY_MESSAGES.common;
  return null;
}
