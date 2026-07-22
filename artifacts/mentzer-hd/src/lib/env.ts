/**
 * Environment Variable Validation
 * ─────────────────────────────────
 * Validates all required environment variables at import time using Zod.
 * Throws a clear error on startup if anything is missing or malformed.
 * Import this module early in your application (e.g. from lib/prisma.ts).
 */

import { z } from "zod";

const envSchema = z.object({
  // Runtime
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  // Database (required)
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Auth.js (required)
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters")
    .optional()
    .refine(
      (v) => process.env.NODE_ENV !== "production" || (v && v.length >= 32),
      "AUTH_SECRET is required in production",
    ),

  // Chapa (optional in development — billing degrades gracefully without keys)
  CHAPA_SECRET_KEY: z.string().optional(),
  CHAPA_WEBHOOK_SECRET: z.string().optional(),

  // App URL (for webhook callback_url)
  NEXTAUTH_URL: z.string().url().optional(),
});

function parseEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`❌ Environment validation failed:\n${issues}`);
  }

  return result.data;
}

// Only validate once per process — skip in test environments if needed
export const env =
  typeof process !== "undefined" ? parseEnv() : ({} as ReturnType<typeof parseEnv>);

// Convenience helpers
export const isDev = env.NODE_ENV === "development";
export const isProd = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";

export const hasChapa = Boolean(env.CHAPA_SECRET_KEY);
