import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";
import { z } from "zod";
import { createLogger } from "@/lib/logger";

const log = createLogger("user-profile-api");

const updateSchema = z.object({
  name: z
    .string()
    .min(1, "Name cannot be empty")
    .max(100, "Name is too long")
    .optional(),
  unitSystem: z.enum(["METRIC", "IMPERIAL"]).optional(),
  timezone: z.string().max(64).optional(),
  notifyRecovery: z.boolean().optional(),
  notifyPR: z.boolean().optional(),
  notifyPlateau: z.boolean().optional(),
  notifyWeeklySummary: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(ip, "profile-update", 10, 60_000);
  if (!rl.success) return rateLimitResponse(rl);

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  // Sanitize name: strip HTML tags
  const updateData = { ...parsed.data };
  if (updateData.name) {
    updateData.name = updateData.name.replace(/<[^>]*>/g, "").trim();
  }

  try {
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        unitSystem: true,
        timezone: true,
        notifyRecovery: true,
        notifyPR: true,
        notifyPlateau: true,
        notifyWeeklySummary: true,
        plan: true,
      },
    });
    log.info("Profile updated", { userId: session.user.id });
    return Response.json({ user });
  } catch (err) {
    log.error("Failed to update profile", err as Error);
    return Response.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      plan: true,
      unitSystem: true,
      timezone: true,
      notifyRecovery: true,
      notifyPR: true,
      notifyPlateau: true,
      notifyWeeklySummary: true,
      createdAt: true,
    },
  });

  if (!user) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ user });
}
