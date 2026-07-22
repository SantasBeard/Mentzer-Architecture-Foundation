/**
 * POST /api/billing/verify
 * ─────────────────────────
 * Called client-side after Chapa redirects back to return_url with ?tx_ref=...
 * This guarantees the subscription is activated even if the webhook fires late.
 */

import { auth } from "@/lib/auth";
import { verifyAndActivate } from "@/lib/services/billing.service";
import { rateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";
import { z } from "zod";

const schema = z.object({ txRef: z.string().min(1) });

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(ip, "billing-verify", 10, 60_000);
  if (!rl.success) return rateLimitResponse(rl);

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Missing tx_ref" }, { status: 400 });
  }

  try {
    await verifyAndActivate(parsed.data.txRef, session.user.id);
    return Response.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    return Response.json({ error: message }, { status: 400 });
  }
}
