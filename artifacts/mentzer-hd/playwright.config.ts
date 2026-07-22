import { defineConfig, devices } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:19030";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,   // auth state is shared; run serially for safety
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI
    ? [
        ["junit", { outputFile: "test-results/e2e-junit.xml" }],
        ["html", { outputFolder: "playwright-report", open: "never" }],
      ]
    : "html",

  use: {
    baseURL: BASE_URL,
    screenshot: "only-on-failure",
    // Video recording requires ffmpeg (not available in all envs); disable for local runs
    video: process.env.CI ? "retain-on-failure" : "off",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Use Nix-provided Chromium in the Replit environment
        launchOptions: {
          executablePath:
            process.env.CHROMIUM_PATH ??
            "/nix/store/5afrhwm7zqn1vb7p5z1mc2rkh2grsfgz-ungoogled-chromium-138.0.7204.100/bin/chromium",
          args: ["--no-sandbox", "--disable-setuid-sandbox"],
        },
      },
    },
  ],

  // Re-use the already-running dev server in the Replit environment.
  // In CI, start it before running Playwright.
  webServer: process.env.CI
    ? {
        command: "pnpm --filter @workspace/mentzer-hd run dev",
        url: BASE_URL,
        reuseExistingServer: false,
        timeout: 60_000,
        env: { PORT: "19030" },
      }
    : undefined,
});
