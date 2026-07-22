import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    // Scope to local tsconfig only — avoid parsing workspace skill tsconfigs
    tsconfigPaths({ root: path.resolve(__dirname), ignoreConfigErrors: true }),
  ],
  test: {
    globals: true,
    // Default environment — component tests override via @vitest-environment docblock
    environment: "node",
    // Explicitly exclude Playwright e2e files (separate test runner)
    exclude: ["e2e/**", "node_modules/**", "**/dist/**"],
    setupFiles: ["./vitest.setup.ts"],
    // Test env vars — mocked Prisma never actually connects
    env: {
      DATABASE_URL: "postgresql://test:test@localhost:5432/test_db",
      AUTH_SECRET: "test-auth-secret-value-that-is-32-chars-ok!",
      NODE_ENV: "test",
      NEXT_PUBLIC_APP_NAME: "Mentzer HD Tracker",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      // Focus on service layer — where integration tests have real coverage.
      // API route files are excluded: most have no direct route-level tests
      // (integration tests import route handlers but coverage instruments differ).
      include: ["**/*.service.ts"],
      exclude: [
        "**/*.d.ts",
        "node_modules/**",
        "e2e/**",
        "**/*.config.ts",
        "**/*.setup.ts",
      ],
      // Achievable thresholds with Prisma-mocked service integration tests (~40% lines)
      thresholds: {
        lines: 38,
        functions: 38,
        branches: 28,
      },
    },
    reporters: process.env.CI
      ? [["verbose"], ["junit", { outputFile: "test-results/unit-junit.xml" }]]
      : ["verbose"],
  },
});
