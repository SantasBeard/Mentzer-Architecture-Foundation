# Mentzer HD Tracker — Architecture & Technical Reference

> A production-ready SaaS strength-training app built on Mike Mentzer's
> **Heavy Duty** principles: brief, infrequent, maximally-intense training.

---

## Table of Contents

1. [Overview](#overview)
2. [Monorepo structure](#monorepo-structure)
3. [Application layers](#application-layers)
4. [Database schema](#database-schema)
5. [Authentication flow](#authentication-flow)
6. [API architecture](#api-architecture)
7. [Recovery engine](#recovery-engine)
8. [Progression engine](#progression-engine)
9. [Analytics platform](#analytics-platform)
10. [Billing flow](#billing-flow)
11. [Notification system](#notification-system)
12. [Security model](#security-model)
13. [Deployment](#deployment)
14. [Scalability roadmap](#scalability-roadmap)

---

## Overview

| Concern | Choice |
|---|---|
| Framework | Next.js 15 App Router (React 19) |
| Language | TypeScript 5.9 (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Database | PostgreSQL (Replit-managed) via Prisma v5 |
| Auth | Auth.js v5 — Credentials provider + JWT sessions |
| State | Zustand v5 (UI) + TanStack Query v5 (server) |
| Animations | Framer Motion |
| Charts | Recharts |
| Payments | Stripe (subscriptions, webhooks) |
| Notifications | In-app, stored in PostgreSQL |
| Logging | Structured in-process logger (JSON-lines in prod) |
| Rate-limiting | In-memory sliding-window (upgrade to Redis/Upstash for horizontal scale) |

---

## Monorepo structure

```
workspace/                        ← pnpm workspace root
├── artifacts/
│   ├── mentzer-hd/               ← Main Next.js application
│   │   ├── prisma/
│   │   │   └── schema.prisma     ← Single source of truth for schema
│   │   ├── src/
│   │   │   ├── app/              ← Next.js App Router pages & API routes
│   │   │   ├── components/       ← React components
│   │   │   ├── lib/              ← Services, utilities, clients
│   │   │   └── stores/           ← Zustand stores
│   │   ├── ARCHITECTURE.md       ← This file
│   │   └── next.config.ts
│   └── api-server/               ← (Reserved) Express API server
└── package.json
```

### App Router layout

```
src/app/
├── (auth)/                       ← Public auth pages (no layout)
│   ├── login/page.tsx
│   └── register/page.tsx
├── (dashboard)/                  ← Protected pages behind DashboardShell
│   ├── layout.tsx                ← Auth guard + DashboardShell
│   ├── error.tsx                 ← Dashboard error boundary
│   ├── dashboard/page.tsx
│   ├── workouts/
│   ├── analytics/
│   ├── settings/
│   │   ├── page.tsx              ← Profile, appearance, notifications, security
│   │   └── billing/page.tsx     ← Plans, subscription status, invoices
│   └── notifications/
├── api/
│   ├── auth/                     ← Auth.js handlers + register
│   ├── billing/                  ← checkout, portal, subscription, invoices
│   ├── exercises/
│   ├── workouts/
│   ├── intelligence/             ← Recovery + progression API
│   ├── analytics/
│   ├── notifications/
│   ├── user/                     ← Profile update, password change
│   └── webhooks/stripe/          ← Stripe webhook receiver
├── error.tsx                     ← Root error boundary
├── global-error.tsx              ← Fatal error boundary (replaces <html>)
└── layout.tsx                    ← Root layout (Providers, fonts)
```

---

## Application layers

```
┌─────────────────────────────────────────────┐
│              Next.js App Router             │
│  Server Components ─────► API Route Handlers│
│       │                         │           │
│  Client Components ◄──── TanStack Query    │
└─────────────────────────────────────────────┘
         │                    │
         ▼                    ▼
┌──────────────────┐  ┌──────────────────────┐
│  Service Layer   │  │  External Services   │
│  (src/lib/)      │  │  • Stripe            │
│  • billing       │  │  • PostgreSQL        │
│  • notification  │  └──────────────────────┘
│  • workout       │
│  • exercise      │
│  • recovery      │
│  • progression   │
│  • analytics     │
└──────────────────┘
         │
         ▼
┌──────────────────┐
│   Prisma Client  │
│   PostgreSQL     │
└──────────────────┘
```

All business logic lives in `src/lib/services/`. API routes are thin — they validate auth, sanitize input with Zod, call a service, and return JSON. Server Components call services directly (no fetch round-trip).

---

## Database schema

### Core tables

| Table | Purpose |
|---|---|
| `users` | Auth + profile + preferences + Stripe customer link |
| `accounts` | OAuth provider accounts (Auth.js) |
| `sessions` | DB sessions (Auth.js, unused with JWT strategy) |
| `exercises` | 49 seeded system exercises + unlimited user-created |
| `workout_sessions` | Top-level workout record |
| `workout_exercises` | Exercise entry within a session (ordered) |
| `workout_sets` | Individual set with weight, reps, RIR, tempo, etc. |

### Billing tables

| Table | Purpose |
|---|---|
| `subscriptions` | Mirrors Stripe subscription — synced via webhook |
| `invoices` | Invoice history from Stripe — synced via webhook |

### Engagement tables

| Table | Purpose |
|---|---|
| `notifications` | In-app notifications (PR celebrations, recovery reminders, plateau alerts) |

### Key enums

| Enum | Values |
|---|---|
| `Plan` | `FREE` / `PRO` / `ELITE` |
| `UnitSystem` | `METRIC` / `IMPERIAL` |
| `SubscriptionStatus` | `ACTIVE / CANCELED / PAST_DUE / TRIALING / …` |
| `NotificationType` | `PR_CELEBRATION / PLATEAU_ALERT / RECOVERY_REMINDER / WEEKLY_SUMMARY / SYSTEM` |

### Schema conventions

- All IDs: `cuid()` — lexicographically sortable, URL-safe, collision-resistant.
- Soft deletes: not used; use Stripe webhook events as the audit log for billing.
- Currency: always stored as **integer cents** (`amountPaid: Int`). Never store floats for money.
- Timestamps: `createdAt @default(now())`, `updatedAt @updatedAt`.

---

## Authentication flow

```
User → /login → Credentials provider
         │
         ▼
  email + password
         │
         ▼
  bcrypt.compare()  (12 rounds)
         │
    ┌────┴────┐
    │ valid   │ invalid
    ▼         ▼
 JWT token  401 error
 (httpOnly cookie, 30d)
    │
    ▼
 session.user = { id, email, name, plan }
```

- Auth.js v5 with **Credentials** strategy only. OAuth providers can be added by registering them in `src/lib/auth.ts`.
- Sessions are JWTs signed with `AUTH_SECRET`. No DB session table in active use.
- Middleware (`src/middleware.ts`) guards all `PROTECTED_ROUTES` by checking `req.auth`. Security headers are applied to every response.
- Passwords are hashed with **bcryptjs** at cost factor 12. Raw passwords never touch the database.

---

## API architecture

All API routes live under `src/app/api/`. Pattern:

```typescript
// 1. Rate-limit the request
// 2. Authenticate (auth() from Auth.js)
// 3. Validate input with Zod
// 4. Call service layer
// 5. Return JSON
```

### Rate-limit namespaces

| Namespace | Limit | Window |
|---|---|---|
| `auth` | 10 req | 15 min |
| `billing-checkout` | 5 req | 1 min |
| `billing-portal` | 5 req | 1 min |
| `profile-update` | 10 req | 1 min |
| `password-change` | 5 req | 15 min |

The in-memory limiter (`src/lib/rate-limit.ts`) is sufficient for single-instance deployments. Replace with **Upstash Redis** when adding horizontal scaling.

---

## Recovery engine

**File:** `src/lib/services/recovery.service.ts`

Uses **exponential fatigue decay** modelled on exercise science literature:

```
fatigue(t) = load × e^(-λt)
```

Where:
- `load` = normalised set intensity (weight / reference × reps factor)
- `λ` = per-muscle decay constant: compounds decay slower than isolation exercises
- `t` = hours since the session

Aggregation: fatigue scores per muscle group are summed across all sessions in the last 14 days, then logistically normalised to [0, 1]:

```
recovery = 1 - logistic(totalFatigue)
```

Recovery score is a value from 0–100%:
- ≥ 70%: Ready to train
- 40–69%: Moderate fatigue
- < 40%: High fatigue → rest recommended

**Important:** `getRecoveryHistory()` in `analytics.service.ts` re-implements the same decay math inline with its own private constants. Any algorithm change must be mirrored in both files.

---

## Progression engine

**File:** `src/lib/services/progression.service.ts`

Uses the **Epley formula** to estimate 1-Rep Max (e1RM):

```
e1RM = weight × (1 + reps / 30)
```

**RIR-adjusted e1RM** accounts for Reps In Reserve:

```
rirAdjusted = e1RM × (1 + rir × 0.025)
```

This adjusts upward when the lifter held back (RIR > 0), giving a fairer comparison across different effort levels.

### Status classification

| Status | Condition |
|---|---|
| `PR` | New all-time best e1RM |
| `PROGRESSING` | Improving trend over last 3+ sessions |
| `PLATEAU` | < 2.5% variation over 3+ sessions |
| `REGRESSING` | Downward trend |
| `INSUFFICIENT_DATA` | Fewer than 2 sessions |

PR detection fires a `notifyPR()` call which creates a `PR_CELEBRATION` notification.

---

## Analytics platform

**File:** `src/lib/services/analytics.service.ts`

### Endpoints

| Function | Description |
|---|---|
| `getVolumeHistory(userId, weeks)` | Weekly / monthly volume bucketed by time period |
| `getExerciseAnalytics(userId, exerciseId)` | Full exercise history with PR detection |
| `getExerciseFrequency(userId, n)` | Top-N exercises by session count |
| `getLoggedExercises(userId)` | Flat list of exercises the user has logged |
| `getRecoveryHistory(userId, days)` | Day-by-day recovery scores (inline decay math) |

### Chart components

All charts use `recharts` with the `dynamic(() => import(...), { ssr: false })` pattern to avoid hydration mismatches.

---

## Billing flow

```
User clicks "Upgrade"
        │
        ▼
POST /api/billing/checkout
  → Find/create Stripe customer
  → Create Checkout Session (mode: subscription)
  → Return { url }
        │
        ▼
User completes payment on Stripe-hosted page
        │
        ▼
Stripe fires: checkout.session.completed
        │
        ▼
POST /api/webhooks/stripe
  → stripe.webhooks.constructEvent() [signature verification]
  → syncSubscription(stripeSubscriptionId)
    → Upsert Subscription record
    → Update user.plan
        │
        ▼
Subsequent events:
  customer.subscription.updated → re-sync
  customer.subscription.deleted → set plan = FREE
  invoice.paid → create Invoice record
```

### Webhook security

- Raw body read with `req.text()` before any parsing.
- Verified with `stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET)`.
- Invalid signatures → 400. Processing errors → 500. Success → 200 `{ received: true }`.

### Plan enforcement

Plan is stored on `users.plan` and updated synchronously when the Stripe subscription status changes. Upgrade/downgrade logic lives entirely in `billing.service.ts`'s `syncSubscription()`.

---

## Notification system

**File:** `src/lib/services/notification.service.ts`

Notifications are stored in the `notifications` table and surfaced via `NotificationBell` in the top navigation.

### Trigger points

| Type | Triggered by | Guard |
|---|---|---|
| `PR_CELEBRATION` | Progression engine — new e1RM detected | `user.notifyPR`, dedup: 1 per exercise per day |
| `PLATEAU_ALERT` | Progression engine — plateau status | `user.notifyPlateau`, dedup: 1 per exercise per week |
| `RECOVERY_REMINDER` | Recovery engine — score < 40% | `user.notifyRecovery`, dedup: 1 per day |
| `WEEKLY_SUMMARY` | Scheduled job (future) | `user.notifyWeeklySummary` |

The `NotificationBell` polls `/api/notifications` every 60 seconds. In production, upgrade to **Server-Sent Events** or **WebSockets** for real-time delivery.

---

## Security model

| Layer | Control |
|---|---|
| Transport | HTTPS (Replit TLS) + HSTS header |
| Auth | JWT (httpOnly cookie) + bcrypt(12) |
| Session | 30-day expiry, re-validated on each request |
| Input | Zod validation on every API route |
| Rate limiting | Per-IP sliding window on all mutating routes |
| Headers | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| Error handling | Stack traces never returned to clients in production |
| Webhooks | Stripe HMAC signature verification on raw body |
| SQL injection | Prevented by Prisma's parameterised queries |
| XSS | Input sanitisation (HTML tag stripping) + React's JSX escaping |

---

## Deployment

### Environment variables (required in production)

```bash
DATABASE_URL=postgresql://...       # Replit-managed PostgreSQL
AUTH_SECRET=<min 32 chars>          # JWT signing key
STRIPE_SECRET_KEY=sk_live_...       # Stripe secret key
STRIPE_WEBHOOK_SECRET=whsec_...     # Stripe webhook signing secret
STRIPE_PRICE_PRO_MONTHLY=price_...
STRIPE_PRICE_PRO_ANNUAL=price_...
STRIPE_PRICE_ELITE_MONTHLY=price_...
STRIPE_PRICE_ELITE_ANNUAL=price_...
```

### Stripe setup

1. Create **Pro** and **Elite** products in Stripe Dashboard.
2. Create monthly + annual prices for each.
3. Set `metadata.plan = "PRO"` or `"ELITE"` on each **product** (not the price).
4. Update the four `STRIPE_PRICE_*` environment variables.
5. Register the webhook endpoint: `https://<your-domain>/api/webhooks/stripe`.
6. Events to subscribe: `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`, `invoice.finalized`.

### Prisma migrations

```bash
# Development (interactive)
npx prisma migrate dev --name <migration_name>

# Production (safe, non-interactive)
npx prisma migrate deploy

# Schema push without migration tracking (development only)
npx prisma db push
```

---

## Scalability roadmap

| Concern | Current | At Scale |
|---|---|---|
| Rate limiting | In-memory Map | Upstash Redis (edge-compatible) |
| Notifications | DB polling (60s) | Server-Sent Events or Pusher |
| Recovery/Progression | Computed on request | Background job + cache |
| Analytics | Computed on request | Materialised views or pre-aggregated table |
| Database | Single Replit PG instance | Supabase / PlanetScale with read replicas |
| Auth | JWT (stateless) | No change needed |
| Billing | Direct Stripe SDK | No change needed |
| Logging | Console / JSON-lines | Datadog / Logtail / OpenTelemetry |
| Error tracking | Console.error | Sentry |
