import { type Page } from '@playwright/test';

/** Stripe test card numbers for various scenarios */
export const STRIPE_TEST_CARDS = {
  /** Standard successful payment */
  visa: '4242424242424242',
  /** Requires authentication (3D Secure) */
  authRequired: '4000002500003155',
  /** Always declined */
  declined: '4000000000000002',
  /** Insufficient funds */
  insufficientFunds: '4000000000009995',
} as const;

/** Standard test card details */
export const TEST_CARD_DETAILS = {
  number: STRIPE_TEST_CARDS.visa,
  expiry: '12/30',
  cvc: '123',
  zip: '10001',
} as const;

/**
 * Fill Stripe card element in an iframe.
 * Stripe Elements renders inside iframes, so we need to locate and fill within them.
 */
export async function fillStripeCard(
  page: Page,
  card: typeof TEST_CARD_DETAILS = TEST_CARD_DETAILS,
) {
  // Wait for Stripe iframe to load
  const stripeFrame = page.frameLocator('iframe[name*="__privateStripeFrame"]').first();

  // Fill card number
  await stripeFrame.getByPlaceholder(/card number/i).fill(card.number);
  // Fill expiry
  await stripeFrame.getByPlaceholder(/mm\s*\/\s*yy/i).fill(card.expiry);
  // Fill CVC
  await stripeFrame.getByPlaceholder(/cvc/i).fill(card.cvc);
  // Fill ZIP if present
  const zipField = stripeFrame.getByPlaceholder(/zip/i);
  if (await zipField.isVisible().catch(() => false)) {
    await zipField.fill(card.zip);
  }
}

/**
 * Check if Stripe is configured (env vars present).
 * Use this to conditionally skip Stripe tests.
 */
export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
