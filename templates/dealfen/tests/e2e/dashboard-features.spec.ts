import { expect, test } from '@playwright/test';
import { login, waitForDashboardReady } from './helpers/auth';

test.describe('Dealfen CRM workspace', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('dashboard shows the CRM command center', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /pipeline: new business/i })).toBeVisible();
    await expect(page.getByText(/revenue command center/i)).toBeVisible();
    await expect(page.getByText('Open pipeline', { exact: true })).toBeVisible();
    await expect(page.getByText('Weighted forecast', { exact: true })).toBeVisible();
    await expect(page.getByText('Won revenue', { exact: true })).toBeVisible();
  });

  test('pipeline stages and seeded deals render', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /qualified/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /discovery/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /proposal/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /negotiation/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /northstar forecasting rollout/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /morrow compliance crm/i })).toBeVisible();
  });

  test('deal drawer opens from a pipeline card', async ({ page }) => {
    await page.getByRole('button', { name: /northstar forecasting rollout/i }).click();
    await expect(page.getByRole('heading', { name: /northstar forecasting rollout/i })).toBeVisible();
    await expect(page.getByText(/deal detail/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /mark won/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /mark lost/i })).toBeVisible();
  });

  test('CRM top-level routes are wired', async ({ page }) => {
    await page.getByRole('link', { name: 'Contacts', exact: true }).click();
    await expect(page.getByRole('heading', { name: /contacts/i })).toBeVisible();
    await expect(page.getByText(/maya chen/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /export csv/i })).toBeVisible();

    await page.getByRole('link', { name: 'Companies', exact: true }).click();
    await expect(page.getByRole('heading', { name: /companies/i })).toBeVisible();
    await expect(page.getByText(/northstar analytics/i)).toBeVisible();

    await page.getByRole('link', { name: 'Activity', exact: true }).click();
    await expect(page.getByRole('heading', { name: /activity calendar/i })).toBeVisible();
    await expect(page.getByText(/security questionnaire/i)).toBeVisible();

    await page.getByRole('link', { name: 'Reports', exact: true }).click();
    await expect(page.getByRole('heading', { name: /reports/i })).toBeVisible();
    await expect(page.getByText(/weighted forecast/i)).toBeVisible();
  });
});
