---
name: Chapa billing integration
description: Chapa (Ethiopian payment gateway) replaces Stripe; key decisions, flow, and outstanding setup steps
---

## Integration pattern
- No Stripe — replaced with `chapa-nodejs` SDK (direct REST, no managed integration)
- Flow: POST /api/billing/checkout → Chapa initialize → redirect to checkout_url → webhook charge.success → verify via API → activate subscription in Prisma
- tx_ref format: `MHD-{8charUserId}-{PLAN}-{INTERVAL}-{timestamp}` — encodes all needed info, parsed by `parseTxRef()`
- tx_ref pre-generated in the route (not in service) so it can be embedded in return_url before calling Chapa

## Schema (no Stripe columns)
- `User.chapaSubscriptionId` — stores last activating tx_ref
- `Subscription.chapaTxRef @unique` — activating tx_ref
- `Invoice.chapaTxRef @unique`, `amountPaid Float` (ETB full units, not cents)

## Webhook security
- Chapa sends secret hash as plain `chapa-signature` header value (not HMAC) — compare directly to `CHAPA_WEBHOOK_SECRET`
- Always verify via Chapa API (`chapa.verify({ tx_ref })`) regardless of header — don't trust payload alone

## Prices (ETB)
- Pro Monthly: 500, Pro Annual: 5000
- Elite Monthly: 1000, Elite Annual: 10000

## No auto-renewal
- Chapa is one-time payment — subscriptions expire at `currentPeriodEnd`
- Renewal = user initiates new checkout; UI shows "Renew" button

## Billing is now active (secrets confirmed set)
- `CHAPA_SECRET_KEY` ✓ set as Replit Secret
- `CHAPA_WEBHOOK_SECRET` ✓ set as Replit Secret
- `NEXTAUTH_URL` ✓ set: production = `https://mentzer-architecture-foundation.replit.app`, development = actual dev domain (no path suffix)
- Webhook URL to register in Chapa dashboard: `https://mentzer-architecture-foundation.replit.app/api/webhooks/chapa`
- All billing routes verified: checkout → 401, webhook GET → 200, subscription → 401 (no more 503)

## Stripe removal
- `stripe` npm package removed (was blocking Replit publishing)
- Stripe connection still attached at platform level (user needs Replit support to detach)
- All Stripe code/files deleted; no references remain in source

**Why:** Stripe unavailable in Ethiopia; Chapa is the leading local gateway supporting telebirr, CBE Birr, Amole, and more.
