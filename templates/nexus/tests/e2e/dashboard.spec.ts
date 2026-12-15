import { test } from '@playwright/test';
import { login } from './helpers/auth';
import { visitAndAssertLoaded } from './helpers/navigation';

test.describe('Dashboard Pages - Auth Required', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('dashboard home loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/dashboard');
  });

  test('settings page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/settings');
  });

  test('profile page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/profile');
  });
});

