import { validatePasswordPolicy } from '@/validators/password-policy';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequired(value: string, label: string): string | null {
  return value.trim() ? null : `${label} is required`;
}

export function validateEmail(value: string): string | null {
  const required = validateRequired(value, 'Email');
  if (required) return required;
  return EMAIL_PATTERN.test(value.trim()) ? null : 'Enter a valid email address';
}

export function validatePassword(value: string): string | null {
  return validatePasswordPolicy(value);
}

export function validatePasswordConfirmation(password: string, confirmation: string): string | null {
  if (!confirmation.trim()) return 'Confirm your new password';
  return confirmation === password ? null : 'Passwords do not match';
}

export function getFirstValidationError(errors: Array<string | null>): string | null {
  return errors.find((error): error is string => Boolean(error)) ?? null;
}
