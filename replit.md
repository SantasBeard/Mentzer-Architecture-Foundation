# Mentzer HD Tracker

A production-grade SaaS application for tracking Heavy Duty (Mike Mentzer) strength training workouts.

## Run & Operate

- `pnpm --filter @workspace/mentzer-hd run dev` — run the Next.js frontend (port auto-assigned by artifact workflow)
- `pnpm --filter @workspace/api-server run dev` — run the Express API server (port 5000)
- `pnpm --filter @workspace/mentzer-hd run prisma:push` — sync Prisma schema to the DB
- `pnpm --filter @workspace/mentzer-hd run prisma:generate` — regenerate Prisma client after schema changes
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- **Framework**: Next.js 15 (App Router, React Server Components)
- **Language**: TypeScript 5.9
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Animation**: Framer Motion
- **State**: Zustand (client-side)
- **ORM**: Prisma v5
- **Database**: PostgreSQL (Replit managed)
- **Auth**: Auth.js v5 (next-auth@beta) — Credentials provider
- **Payments**: Stripe (installed, not integrated)

## Folder Architecture (`artifacts/mentzer-hd/src/`)

```
src/
├── app/                          # Next.js App Router
│   ├── globals.css               # Global styles + CSS design tokens
│   ├── layout.tsx                # Root layout (providers, fonts, meta)
│   ├── page.tsx                  # Public landing page
│   ├── not-found.tsx             # 404 page
│   ├── (auth)/                   # Route group — centered auth layout
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/              # Route group — dashboard shell layout
│   │   ├── layout.tsx            # Server-side session check + shell
│   │   ├── dashboard/page.tsx
│   │   └── settings/page.tsx
│   └── api/
│       └── auth/
│           ├── [...nextauth]/route.ts   # Auth.js handler
│           └── register/route.ts       # User registration endpoint
├── components/
│   ├── providers.tsx             # SessionProvider + QueryClient + ThemeProvider
│   ├── layout/
│   │   ├── sidebar.tsx           # Animated collapsible sidebar
│   │   ├── top-nav.tsx           # Top navigation bar
│   │   └── dashboard-shell.tsx   # Dashboard layout wrapper
│   └── ui/                       # shadcn/ui components + ThemeToggle
├── lib/
│   ├── auth.ts                   # Auth.js config (Credentials provider, callbacks)
│   ├── prisma.ts                 # Prisma client singleton
│   ├── stripe.ts                 # Stripe client (billing deferred)
│   └── utils.ts                  # cn(), formatDate(), formatRelativeTime()
├── middleware.ts                 # Auth middleware (protects /dashboard, /settings, etc.)
├── stores/
│   ├── ui-store.ts               # Zustand: sidebar state, mobile open, command palette
│   └── user-store.ts             # Zustand: hydrated user data
└── types/
    └── index.ts                  # Shared domain types (UserProfile, Workout, Exercise…)
```

## Database Schema (`prisma/schema.prisma`)

Auth.js-compatible schema:
- `User` — email, password (bcrypt), role (USER/ADMIN), plan (FREE/PRO/ELITE)
- `Account` — OAuth accounts linked to users
- `Session` — active sessions
- `VerificationToken` — email verification

## Architecture Decisions

- **Route groups** `(auth)` and `(dashboard)` keep layout logic isolated — auth pages get a centered card layout, dashboard pages get the full shell.
- **Server-side session** — `auth()` is called in Server Components (layout + pages) to avoid client-side flashes; the session is passed down to `<Providers>` for client-side `useSession()`.
- **Prisma singleton** — global caching pattern prevents connection pool exhaustion during Next.js hot reloads.
- **Zustand `persist` middleware** — sidebar collapsed state survives page refreshes via `localStorage`; sensitive state (user info) uses in-memory only store.
- **Stripe deferred** — client is initialized but all billing logic is a TODO stub, ready for Sprint 2.
- **AUTH_SECRET** is set as a shared env var (generated random hex). Replace with a proper secret before going to production.

## Protected Routes

Middleware (`src/middleware.ts`) guards these paths:
- `/dashboard`, `/workouts`, `/progress`, `/programs`, `/nutrition`, `/settings`

Unauthenticated users are redirected to `/login?callbackUrl=<original-path>`.
Authenticated users visiting `/login` or `/register` are redirected to `/dashboard`.

## Environment Variables

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | ✅ | Managed by Replit |
| `AUTH_SECRET` | ✅ | Set (random hex). Rotate before production. |
| `STRIPE_SECRET_KEY` | Sprint 2 | Set when billing is implemented |
| `STRIPE_PRICE_PRO_MONTHLY` | Sprint 2 | Stripe price ID |
| `STRIPE_PRICE_PRO_ANNUAL` | Sprint 2 | Stripe price ID |
| `NEXT_PUBLIC_APP_NAME` | ✅ | "Mentzer HD Tracker" |

## User Preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any `prisma/schema.prisma` change, run `prisma:generate` then `prisma:push`.
- Do NOT run `pnpm dev` at the workspace root — use the workflow system.
- The Stripe client will throw in production if `STRIPE_SECRET_KEY` is not set; it uses a placeholder in development.
- `@tanstack/react-query` is in the monorepo catalog — use `"catalog:"` when referencing it in other packages.
