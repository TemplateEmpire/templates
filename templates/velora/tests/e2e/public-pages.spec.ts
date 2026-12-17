import { test } from '@playwright/test';
import { visitAndAssertLoaded } from './helpers/navigation';

test.describe('Public Pages: No Auth Required', () => {
  test('home page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/');
  });

  test('login page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/login');
  });

  test('register page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/register');
  });

  test('forgot password page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/forgot-password');
  });
});
