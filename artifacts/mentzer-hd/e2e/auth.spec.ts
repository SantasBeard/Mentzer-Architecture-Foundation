/**
 * E2E — Authentication Flow
 * Tests the full register → login → protected-route → logout cycle
 * against the running dev server.
 */

import { test, expect } from "@playwright/test";
import { TEST_USER, registerUser, loginUser } from "./helpers";

test.describe.configure({ mode: "serial" }); // share the same test user across tests

test.describe("Registration", () => {
  test("new user can register and lands on dashboard", async ({ page }) => {
    await page.goto("/register");
    await expect(page).toHaveTitle(/mentzer/i);

    await registerUser(page);

    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("duplicate email shows an error toast", async ({ page }) => {
    await page.goto("/register");

    // Try to register with the same email used in the previous test
    await page.fill('[id="name"]', TEST_USER.name);
    await page.fill('[id="email"]', TEST_USER.email);
    await page.fill('[id="password"]', TEST_USER.password);
    await page.fill('[id="confirmPassword"]', TEST_USER.password);
    await page.click('button[type="submit"]');

    // Should stay on register page and show a toast
    await expect(page).toHaveURL(/\/register/);
    await expect(page.locator("[data-sonner-toast]")).toBeVisible({ timeout: 5_000 });
  });

  test("mismatched passwords shows inline validation error", async ({ page }) => {
    await page.goto("/register");

    await page.fill('[id="name"]', "Someone");
    await page.fill('[id="email"]', "other@example.com");
    await page.fill('[id="password"]', "ValidPass1!");
    await page.fill('[id="confirmPassword"]', "DifferentPass1!");
    await page.click('button[type="submit"]');

    await expect(page.getByText(/do not match/i)).toBeVisible();
  });
});

test.describe("Login", () => {
  test("registered user can log in and land on dashboard", async ({ page }) => {
    await page.goto("/login");
    await loginUser(page);
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("wrong password shows an error", async ({ page }) => {
    await page.goto("/login");

    await page.fill('[id="email"]', TEST_USER.email);
    await page.fill('[id="password"]', "WrongPassword999!");
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator("[data-sonner-toast]")).toBeVisible({ timeout: 5_000 });
  });

  test("show/hide password toggle works on login form", async ({ page }) => {
    await page.goto("/login");

    const passwordInput = page.locator('[id="password"]');
    await expect(passwordInput).toHaveAttribute("type", "password");

    await page.click('button[aria-label="Show password"]');
    await expect(passwordInput).toHaveAttribute("type", "text");

    await page.click('button[aria-label="Hide password"]');
    await expect(passwordInput).toHaveAttribute("type", "password");
  });
});

test.describe("Authorization", () => {
  test("unauthenticated user is redirected to /login from protected routes", async ({ page }) => {
    for (const path of ["/dashboard", "/workouts", "/analytics", "/notifications", "/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login/, { timeout: 8_000 });
    }
  });

  test("authenticated user stays on dashboard", async ({ page }) => {
    await page.goto("/login");
    await loginUser(page);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/);
    // Should NOT be redirected
    await expect(page).not.toHaveURL(/\/login/);
  });
});

test.describe("Navigation", () => {
  test("sign-in link on register page works", async ({ page }) => {
    await page.goto("/register");
    await page.click('a:has-text("Sign in")');
    await expect(page).toHaveURL(/\/login/);
  });

  test("create-account link on login page works", async ({ page }) => {
    await page.goto("/login");
    await page.click('a:has-text("Create one")');
    await expect(page).toHaveURL(/\/register/);
  });
});
