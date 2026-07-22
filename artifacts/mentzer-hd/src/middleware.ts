import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

// ─── Protected routes ─────────────────────────────────────────────────────────

const PROTECTED_ROUTES = [
  "/dashboard",
  "/workouts",
  "/progress",
  "/programs",
  "/nutrition",
  "/settings",
  "/analytics",
  "/notifications",
];

const AUTH_ROUTES = ["/login", "/register"];

// ─── Security headers ─────────────────────────────────────────────────────────

const SECURITY_HEADERS: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

function applySecurityHeaders(response: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

// ─── Middleware ───────────────────────────────────────────────────────────────

export default auth((req) => {
  const session = req.auth;
  const { pathname } = req.nextUrl;

  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // Not authenticated → redirect to login
  if (isProtected && !session) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return applySecurityHeaders(NextResponse.redirect(loginUrl));
  }

  // Authenticated → skip auth pages, go to dashboard
  if (isAuthRoute && session) {
    return applySecurityHeaders(
      NextResponse.redirect(new URL("/dashboard", req.url)),
    );
  }

  return applySecurityHeaders(NextResponse.next());
});

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image  (image optimization)
     * - favicon.ico
     * - public folder files
     * - Chapa webhook (handled by route handler)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
