import { auth } from "@/lib/auth";
import { cancelSubscription } from "@/lib/services/billing.service";
import { rateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(ip, "billing-cancel", 3, 60_000);
  if (!rl.success) return rateLimitResponse(rl);

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await cancelSubscription(session.user.id);
    return Response.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Cancellation failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
