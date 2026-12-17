import { expect, test, type Page } from '@playwright/test';
import { DEMO_USER, waitForDashboardReady } from './helpers/auth';

async function loginThroughUi(page: Page) {
  await page.goto('/login');
  await page.getByLabel(/email/i).fill(DEMO_USER.email);
  await page.getByLabel(/password/i).fill(DEMO_USER.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL(/\/dashboard(?:\/|$)/, { timeout: 30_000 });
  await waitForDashboardReady(page);
}

test.describe('Boardwold workspace', () => {
  test.setTimeout(60_000);

  test.beforeEach(async ({ page }) => {
    await loginThroughUi(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
    await expect(page.getByRole('heading', { name: /q2 launch sprint/i })).toBeVisible({ timeout: 30_000 });
  });

  test('shows the seeded PM workspace with instant view switching', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /q2 launch sprint/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: /kanban/i })).toBeVisible();
    await page.getByRole('button', { name: 'List', exact: true }).click();
    await expect(page.locator('button').filter({ hasText: /finalise launch qa checklist/i }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Table', exact: true }).click();
    await expect(page.getByRole('columnheader', { name: /assignee/i })).toBeVisible();
  });

  test('opens side-pane task details without leaving the board', async ({ page }) => {
    await page.getByText(/finalise launch qa checklist/i).first().click();
    await expect(page.getByRole('heading', { name: /finalise launch qa checklist/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Checklist', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Comments', exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('quick-add creates a persisted task', async ({ page }) => {
    const title = `Buyer sim follow-up ${Date.now()}`;
    await page.getByPlaceholder(/quick add task/i).fill(title);
    await page.keyboard.press('Enter');
    await expect(page.getByText(title)).toBeVisible({ timeout: 15000 });
  });

  test('updates task detail state without leaving the workspace', async ({ page }) => {
    const title = `State move check ${Date.now()}`;
    const checklistItem = `QA evidence ${Date.now()}`;

    await page.getByPlaceholder(/quick add task/i).fill(title);
    await page.keyboard.press('Enter');
    await expect(page.getByText(title)).toBeVisible({ timeout: 15000 });

    await page.getByText(title).first().click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();

    await page.getByPlaceholder(/add checklist item/i).fill(checklistItem);
    await page.keyboard.press('Enter');
    await expect(page.getByText(checklistItem)).toBeVisible({ timeout: 15000 });

    await page.getByLabel('Status').selectOption({ label: 'In Progress' });
    await page.getByRole('button', { name: 'Table', exact: true }).click();
    await expect(page.getByRole('row').filter({ hasText: title })).toContainText(/in-progress/i, {
      timeout: 15000,
    });
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('pushes workspace updates to another open tab', async ({ page, context }) => {
    const secondPage = await context.newPage();
    const title = `Realtime buyer check ${Date.now()}`;
    const streamRequested = secondPage.waitForRequest((request) =>
      request.url().includes('/api/boardwold/workspace/stream'),
    );

    await secondPage.goto('/dashboard');
    await streamRequested;
    await waitForDashboardReady(secondPage);
    await expect(secondPage.getByRole('heading', { name: /q2 launch sprint/i })).toBeVisible();
    await secondPage.waitForTimeout(500);

    await page.getByPlaceholder(/quick add task/i).fill(title);
    await page.keyboard.press('Enter');

    await expect(page.getByText(title)).toBeVisible({ timeout: 15000 });
    await expect(secondPage.getByText(title)).toBeVisible({ timeout: 15000 });
    await secondPage.close();
  });
});
