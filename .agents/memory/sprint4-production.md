---
name: Sprint 4 Production Readiness
description: All production-readiness features shipped in Sprint 4 — billing, notifications, settings, security, error boundaries, rate limiting
---

## What was shipped

### Database (Prisma schema)
- Added to `User`: `stripeCustomerId`, `stripeSubscriptionId`, `unitSystem` (UnitSystem enum), `timezone`, `notifyRecovery/PR/Plateau/WeeklySummary` booleans
- New models: `Subscription`, `Invoice`, `Notification`
- New enums: `UnitSystem`, `SubscriptionStatus`, `BillingInterval`, `InvoiceStatus`, `NotificationType`
- Schema applied via `prisma db push` (not `migrate dev` — non-interactive env)

### Billing (Stripe)
- `src/lib/stripe.ts` — Stripe client, STRIPE_PRICES, PLAN_FEATURES, formatPrice
- `src/lib/services/billing.service.ts` — createCheckoutSession, createPortalSession, getSubscription, getInvoices, handleStripeWebhook, syncSubscription (webhook sync)
- API routes: `/api/billing/checkout`, `/api/billing/portal`, `/api/billing/subscription`, `/api/billing/invoices`
- Webhook: `/api/webhooks/stripe` — raw body via `req.text()`, signature verified with `stripe.webhooks.constructEvent()`
- NOT using stripe-replit-sync (Next.js app, not Express); all billing data in Prisma

### Notifications
- `src/lib/services/notification.service.ts` — createNotification, notifyPR, notifyPlateau, notifyLowRecovery, getNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification
- API routes: `/api/notifications` (GET list + PATCH mark-all-read), `/api/notifications/[id]` (PATCH mark read, DELETE)
- `NotificationBell` in TopNav — polls every 60s, shows unread badge, dismiss/mark-read UI

### Settings page (fully functional)
- `/settings` — server component fetches user, renders: ProfileForm, AppearanceSettings (theme via next-themes), NotificationSettings (saves optimistically), SecurityForm (password change)
- `/settings/billing` — plan cards, active subscription summary, invoice history, checkout + portal buttons

### User API routes
- `/api/user/profile` — PATCH (name, unitSystem, timezone, notify prefs) + GET
- `/api/user/password` — POST (change password, bcrypt 12 rounds, rate-limited 5/15min)

### Security & infrastructure
- `src/lib/logger.ts` — structured logger, JSON-lines in prod
- `src/lib/rate-limit.ts` — in-memory sliding window; namespaces: auth, billing-checkout, billing-portal, profile-update, password-change
- `src/lib/env.ts` — Zod-based env validation at startup
- Middleware updated: added /analytics + /notifications to protected routes; security headers on all responses
- next.config.ts: HTTP security headers via headers() config
- Error boundaries: `error.tsx`, `global-error.tsx`, `(dashboard)/error.tsx`

### Documentation
- `ARCHITECTURE.md` at repo root — comprehensive: schema, auth flow, billing flow, recovery/progression algorithm docs, security model, deployment guide, scalability roadmap

## Critical implementation decisions

**Stripe webhook**: Use `req.text()` for raw body in Next.js App Router route handlers. NOT `req.json()` — that would break HMAC verification.

**No stripe-replit-sync**: The skill's pattern is for Express + raw SQL. This app uses Next.js + Prisma. All subscription/invoice data lives in Prisma's public schema.

**Notification dedup**: PR_CELEBRATION deduped per exercise per day; PLATEAU_ALERT deduped per exercise per week; RECOVERY_REMINDER deduped per user per day.

**Plan on User model**: `user.plan` is updated synchronously from webhook events via `syncSubscription()`. Always trust `User.plan` for feature gating; `Subscription.status` for billing UI.

**TypeScript control flow fix**: In billing.service.ts `syncSubscription`, use `if (user?.id) userId = user.id;` not `userId = user?.id` — TS narrows userId to string in that branch and rejects `string | undefined` assignment.
