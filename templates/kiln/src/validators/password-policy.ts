import { isCommonPassword } from './common-passwords';

export const PASSWORD_POLICY_MESSAGES = {
  minLength: 'Password must be at least 12 characters',
  common: 'This password is too common -- please choose a stronger one',
  lowDiversity: 'Password must use a wider mix of characters',
} as const;

export function validatePasswordPolicy(value: string): string | null {
  if (value.length < 12) return PASSWORD_POLICY_MESSAGES.minLength;
  if (isCommonPassword(value)) return PASSWORD_POLICY_MESSAGES.common;
  if (!hasMeaningfulCharacterDiversity(value)) return PASSWORD_POLICY_MESSAGES.lowDiversity;
  return null;
}

export function hasMeaningfulCharacterDiversity(value: string): boolean {
  const compact = value.replace(/\s+/g, '').toLowerCase();
  return new Set(compact).size >= 4;
}
