import { type Page, expect } from '@playwright/test';

/**
 * Fill a form field by label text and submit.
 * Handles text inputs, textareas, and selects.
 */
export async function fillField(page: Page, label: string | RegExp, value: string) {
  const field = page.getByLabel(label);
  const tagName = await field.evaluate((el) => el.tagName.toLowerCase());

  if (tagName === 'select') {
    await field.selectOption(value);
  } else {
    await field.fill(value);
  }
}

/**
 * Fill multiple form fields by label and submit the form.
 * @param fields - Record of label -> value pairs
 * @param submitLabel - Button text to click for submission
 */
export async function fillAndSubmit(
  page: Page,
  fields: Record<string, string>,
  submitLabel: string | RegExp = /save|submit|create|update/i,
) {
  for (const [label, value] of Object.entries(fields)) {
    await fillField(page, label, value);
  }
  await page.getByRole('button', { name: submitLabel }).click();
}

/**
 * Assert a toast notification appears with the expected text.
 * Works with sonner toasts (used across all templates).
 */
export async function expectToast(page: Page, text: string | RegExp, timeout = 5000) {
  const toast = page.locator('[data-sonner-toast]', { hasText: text });
  await expect(toast.first()).toBeVisible({ timeout });
}

/**
 * Assert no toast notification with error-like text appears.
 */
export async function expectNoErrorToast(page: Page, timeout = 2000) {
  const errorToast = page.locator('[data-sonner-toast][data-type="error"]');
  await expect(errorToast).toHaveCount(0, { timeout });
}

/**
 * Wait for a loading state to resolve (spinner or skeleton).
 */
export async function waitForLoaded(page: Page, timeout = 10_000) {
  // Wait for any loading indicators to disappear
  const loadingIndicators = page.locator(
    '[data-loading], .animate-spin, .animate-pulse, [aria-busy="true"]',
  );
  await expect(loadingIndicators).toHaveCount(0, { timeout });
}

/**
 * Click a dialog/modal confirm button.
 */
export async function confirmDialog(page: Page, buttonText: string | RegExp = /confirm|yes|delete|remove/i) {
  const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'));
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: buttonText }).click();
}

/**
 * Dismiss a dialog/modal by clicking cancel.
 */
export async function dismissDialog(page: Page) {
  const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'));
  await dialog.getByRole('button', { name: /cancel|close|no/i }).click();
}

