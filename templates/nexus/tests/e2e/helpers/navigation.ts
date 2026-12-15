import { type Page, expect } from '@playwright/test';

/**
 * Visit a route and assert it loads without errors.
 * Checks: no 404, no blank page, no uncaught JS errors.
 */
export async function visitAndAssertLoaded(page: Page, path: string) {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  const response = await page.goto(path);

  // Assert HTTP status is not 404/500
  expect(response?.status(), `${path} returned ${response?.status()}`).toBeLessThan(500);
  expect(response?.status(), `${path} returned 404`).not.toBe(404);

  // Wait for page to finish loading
  await page.waitForLoadState('networkidle');

  // Assert page is not blank
  const bodyText = await page.locator('body').innerText();
  expect(bodyText.length, `${path} rendered blank page`).toBeGreaterThan(0);

  // Assert no uncaught JS errors
  expect(errors, `${path} had JS errors: ${errors.join(', ')}`).toHaveLength(0);
}

/**
 * Click a button/link and assert navigation or modal opens.
 */
export async function clickAndAssert(
  page: Page,
  selector: string,
  expectedResult: { url?: RegExp; visible?: string },
) {
  await page.locator(selector).click();
  if (expectedResult.url) {
    await page.waitForURL(expectedResult.url);
  }
  if (expectedResult.visible) {
    await expect(page.locator(`text=${expectedResult.visible}`)).toBeVisible();
  }
}

