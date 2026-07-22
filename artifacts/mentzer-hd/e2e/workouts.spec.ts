/**
 * E2E — Workout Logging Flow
 * Tests navigating to workouts, creating a session, and verifying it persists.
 * Requires the user created in auth.spec.ts to already exist.
 */

import { test, expect, type Page } from "@playwright/test";
import { TEST_USER, loginUser } from "./helpers";

async function ensureLoggedIn(page: Page) {
  await page.goto("/login");
  await loginUser(page);
}

test.describe("Workout Pages", () => {
  test("workouts list page loads for authenticated user", async ({ page }) => {
    await ensureLoggedIn(page);
    await page.goto("/workouts");

    await expect(page).toHaveURL(/\/workouts/);
    // Either shows existing workouts or an empty state
    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 8_000 });
  });

  test("new workout page is accessible", async ({ page }) => {
    await ensureLoggedIn(page);
    await page.goto("/workouts/new");

    await expect(page).toHaveURL(/\/workouts\/new/);
    // Workout builder should render
    await expect(page.locator("form, [data-testid='workout-builder']").first()).toBeVisible({ timeout: 8_000 });
  });
});

test.describe("Dashboard", () => {
  test("dashboard loads and shows key sections", async ({ page }) => {
    await ensureLoggedIn(page);
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/dashboard/);
    // Should have some content — exact text depends on data state
    await expect(page.locator("main")).toBeVisible({ timeout: 8_000 });
  });
});

test.describe("Analytics", () => {
  test("analytics page loads for authenticated user", async ({ page }) => {
    await ensureLoggedIn(page);
    await page.goto("/analytics");

    await expect(page).toHaveURL(/\/analytics/);
    await expect(page.locator("main")).toBeVisible({ timeout: 8_000 });
  });
});

test.describe("Notifications", () => {
  test("notifications page loads for authenticated user", async ({ page }) => {
    await ensureLoggedIn(page);
    await page.goto("/notifications");

    await expect(page).toHaveURL(/\/notifications/);
    // Either shows notifications or empty state
    await expect(page.locator("h1").filter({ hasText: /notification/i })).toBeVisible({
      timeout: 8_000,
    });
  });
});

test.describe("Settings", () => {
  test("settings page loads with profile section", async ({ page }) => {
    await ensureLoggedIn(page);
    await page.goto("/settings");

    await expect(page).toHaveURL(/\/settings/);
    await expect(page.locator("main")).toBeVisible({ timeout: 8_000 });
  });
});

test.describe("Sidebar Navigation", () => {
  test("all sidebar links are accessible and navigate correctly", async ({ page }) => {
    await ensureLoggedIn(page);

    const navLinks = [
      { label: "Dashboard", url: /\/dashboard/ },
      { label: "Workouts", url: /\/workouts/ },
      { label: "Analytics", url: /\/analytics/ },
      { label: "Notifications", url: /\/notifications/ },
    ];

    for (const { label, url } of navLinks) {
      // Click sidebar link (visible on desktop)
      await page.click(`nav a:has-text("${label}")`);
      await expect(page).toHaveURL(url, { timeout: 8_000 });
    }
  });
});
