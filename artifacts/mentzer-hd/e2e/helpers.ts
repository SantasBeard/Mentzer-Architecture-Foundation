/**
 * E2E test helpers and shared state.
 */

import type { Page } from "@playwright/test";

/** Unique test user per test run to avoid conflicts between runs. */
export const TEST_USER = {
  name: "E2E Tester",
  email: `e2e-${Date.now()}@mentzer.test`,
  password: "TestPass123!",
};

/** Fill and submit the registration form. Assumes page is at /register. */
export async function registerUser(
  page: Page,
  user = TEST_USER,
): Promise<void> {
  await page.fill('[id="name"]', user.name);
  await page.fill('[id="email"]', user.email);
  await page.fill('[id="password"]', user.password);
  await page.fill('[id="confirmPassword"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/dashboard**", { timeout: 15_000 });
}

/** Fill and submit the login form. Assumes page is at /login. */
export async function loginUser(
  page: Page,
  user = TEST_USER,
): Promise<void> {
  await page.fill('[id="email"]', user.email);
  await page.fill('[id="password"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/dashboard**", { timeout: 15_000 });
}
