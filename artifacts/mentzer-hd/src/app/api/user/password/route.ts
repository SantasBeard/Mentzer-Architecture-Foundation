import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { rateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";
import { z } from "zod";
import { createLogger } from "@/lib/logger";

const log = createLogger("user-password-api");

const schema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and a number",
    ),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(ip, "password-change", 5, 15 * 60_000); // 5 per 15 min
  if (!rl.success) return rateLimitResponse(rl);

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 422 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { password: true },
  });

  if (!user?.password) {
    return Response.json(
      { error: "Password change is not available for OAuth accounts" },
      { status: 400 },
    );
  }

  const isValid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.password,
  );
  if (!isValid) {
    log.warn("Incorrect current password attempt", { userId: session.user.id });
    return Response.json({ error: "Current password is incorrect" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashed },
  });

  log.info("Password changed", { userId: session.user.id });
  return Response.json({ success: true });
}
