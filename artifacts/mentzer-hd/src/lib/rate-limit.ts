/**
 * In-Memory Rate Limiter
 * ──────────────────────
 * Sliding-window rate limiter backed by a Map.
 * Suitable for single-instance deployments; swap for Redis/Upstash
 * when horizontal scaling is needed.
 *
 * Usage in API routes:
 *   const result = rateLimit(ip, 'auth', 5, 60_000); // 5 req/min
 *   if (!result.success) return rateLimitResponse(result);
 */

import { NextResponse } from "next/server";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Global store — persists across requests in the same Node.js process
const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetAt) store.delete(key);
    }
  }, 5 * 60 * 1000);
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
}

/**
 * @param identifier  Unique key (e.g. IP address or userId)
 * @param namespace   Rate-limit bucket (e.g. 'auth', 'api', 'billing')
 * @param limit       Maximum requests allowed in the window
 * @param windowMs    Window duration in milliseconds
 */
export function rateLimit(
  identifier: string,
  namespace: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const key = `${namespace}:${identifier}`;
  const now = Date.now();

  let entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + windowMs };
    store.set(key, entry);
    return { success: true, remaining: limit - 1, limit, resetAt: entry.resetAt };
  }

  if (entry.count >= limit) {
    return { success: false, remaining: 0, limit, resetAt: entry.resetAt };
  }

  entry.count++;
  return {
    success: true,
    remaining: limit - entry.count,
    limit,
    resetAt: entry.resetAt,
  };
}

/** Helper: build a 429 Too Many Requests response with Retry-After header */
export function rateLimitResponse(result: RateLimitResult): NextResponse {
  const retryAfterSecs = Math.ceil((result.resetAt - Date.now()) / 1000);
  return NextResponse.json(
    {
      error: "Too many requests",
      message: "Rate limit exceeded. Please try again later.",
      retryAfter: retryAfterSecs,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSecs),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
      },
    },
  );
}

/** Extract the real client IP from Next.js request headers */
export function getClientIp(req: Request): string {
  const headers = req instanceof Request ? req.headers : new Headers();
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown"
  );
}
