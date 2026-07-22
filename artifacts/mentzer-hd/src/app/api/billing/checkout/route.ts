import { auth } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/services/billing.service";
import { rateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";
import { buildTxRef } from "@/lib/chapa";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  plan: z.enum(["PRO", "ELITE"]),
  interval: z.enum(["monthly", "annual"]),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(ip, "billing-checkout", 5, 60_000);
  if (!rl.success) return rateLimitResponse(rl);

  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid plan or interval" }, { status: 400 });
  }

  if (!process.env.CHAPA_SECRET_KEY) {
    return Response.json(
      { error: "Billing is not configured yet. Please contact support." },
      { status: 503 },
    );
  }

  const origin = req.headers.get("origin") ?? "http://localhost:3000";
  const { plan, interval } = parsed.data;

  // Generate tx_ref first so we can embed it in the return_url
  const txRef = buildTxRef(session.user.id, plan, interval);

  // Fetch user name for Chapa
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });
  const nameParts = (user?.name ?? "").trim().split(" ");
  const firstName = nameParts[0] || "Customer";
  const lastName = nameParts.slice(1).join(" ") || ".";

  try {
    const { url } = await createCheckoutSession({
      userId: session.user.id,
      firstName,
      lastName,
      email: session.user.email,
      plan,
      interval,
      txRef,
      returnUrl: `${origin}/settings/billing?success=1&tx_ref=${txRef}`,
      cancelUrl: `${origin}/settings/billing?canceled=1`,
    });

    if (!url) {
      return Response.json({ error: "Failed to create checkout session" }, { status: 500 });
    }

    return Response.json({ url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
