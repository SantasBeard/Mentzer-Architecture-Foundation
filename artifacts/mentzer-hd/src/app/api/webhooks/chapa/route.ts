/**
 * Chapa Webhook Handler
 * ──────────────────────
 * Receives payment success events from Chapa.
 * Security: verifies the Chapa-Signature header against CHAPA_WEBHOOK_SECRET,
 * then independently verifies the transaction via the Chapa API.
 *
 * Register this URL in your Chapa dashboard → Settings → Webhooks:
 *   https://<your-domain>/api/webhooks/chapa
 */

import { NextResponse } from "next/server";
import { handleChapaWebhook } from "@/lib/services/billing.service";
import { createLogger } from "@/lib/logger";

export const runtime = "nodejs";

const log = createLogger("chapa-webhook");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Chapa sends the secret hash as a plain header value
  const signature = req.headers.get("chapa-signature");

  try {
    await handleChapaWebhook(body, signature);
    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook failed";
    log.error("Chapa webhook error", err as Error);
    const status = message.includes("Invalid webhook signature") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

// Chapa may also call back as GET to verify the endpoint is reachable
export async function GET() {
  return NextResponse.json({ ok: true });
}
