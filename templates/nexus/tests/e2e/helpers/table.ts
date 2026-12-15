import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Get the data table on the page (supports both <table> and div-based tables).
 */
export function getTable(page: Page): Locator {
  return page.locator('table, [role="table"]').first();
}

/**
 * Assert the table has the expected number of data rows.
 * Excludes header rows.
 */
export async function expectTableRows(page: Page, count: number, timeout = 10_000) {
  const table = getTable(page);
  await expect(table).toBeVisible({ timeout });

  const rows = table.locator('tbody tr, [role="row"]').filter({ hasNot: page.locator('th, [role="columnheader"]') });
  await expect(rows).toHaveCount(count, { timeout });
}

/**
 * Assert the table has at least N rows.
 */
export async function expectMinTableRows(page: Page, minCount: number, timeout = 10_000) {
  const table = getTable(page);
  await expect(table).toBeVisible({ timeout });

  const rows = table.locator('tbody tr, [role="row"]').filter({ hasNot: page.locator('th, [role="columnheader"]') });
  const count = await rows.count();
  expect(count).toBeGreaterThanOrEqual(minCount);
}

/**
 * Click an action button in a specific table row.
 * @param rowText - Text to identify the target row
 * @param actionName - Button name within that row
 */
export async function clickRowAction(page: Page, rowText: string | RegExp, actionName: string | RegExp) {
  const row = getTable(page).locator('tbody tr, [role="row"]').filter({ hasText: rowText });
  await row.getByRole('button', { name: actionName }).click();
}

/**
 * Type into a search/filter input above a table.
 */
export async function searchTable(page: Page, query: string) {
  const searchInput = page
    .getByPlaceholder(/search|filter/i)
    .or(page.getByRole('searchbox'))
    .or(page.getByLabel(/search|filter/i));
  await searchInput.first().fill(query);
  // Allow debounce
  await page.waitForTimeout(500);
}

/**
 * Click a pagination button (next, previous, or page number).
 */
export async function clickPagination(page: Page, target: 'next' | 'previous' | number) {
  if (typeof target === 'number') {
    await page.getByRole('button', { name: String(target) }).click();
  } else {
    await page.getByRole('button', { name: new RegExp(target, 'i') }).click();
  }
}

/**
 * Assert a table column header exists.
 */
export async function expectColumnHeader(page: Page, headerText: string | RegExp) {
  const table = getTable(page);
  await expect(table.locator('th, [role="columnheader"]').filter({ hasText: headerText })).toBeVisible();
}

