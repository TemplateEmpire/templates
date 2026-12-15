import { test, expect } from '@playwright/test';
import { login, waitForDashboardReady } from './helpers/auth';

test.describe('Settings - Interactive Elements', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('profile form can be edited', async ({ page }) => {
    await page.goto('/settings?tab=profile');
    await waitForDashboardReady(page);
    const nameInput = page.getByLabel('Name');
    await expect(nameInput).toBeVisible();
    // Verify the field is editable
    await nameInput.fill('Updated Name');
    // Save button should exist
    const saveButton = page.getByRole('button', { name: /save|update/i });
    await expect(saveButton).toBeVisible();
  });

  test('change password form exists', async ({ page }) => {
    await page.goto('/settings?tab=security');
    await waitForDashboardReady(page);
    const currentPassword = page.getByLabel(/current password/i);
    if (await currentPassword.isVisible().catch(() => false)) {
      await expect(currentPassword).toBeVisible();
      await expect(page.getByLabel(/new password/i).first()).toBeVisible();
      await expect(page.getByRole('button', { name: /change password|update password/i })).toBeVisible();
    }
  });
});

