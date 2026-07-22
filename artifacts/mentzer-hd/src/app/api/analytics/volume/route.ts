import { auth } from "@/lib/auth";
import { getVolumeHistory } from "@/lib/services/analytics.service";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const groupBy = (searchParams.get("groupBy") ?? "week") as "week" | "month";
  const count = parseInt(searchParams.get("count") ?? "12", 10);
  const data = await getVolumeHistory(session.user.id, groupBy, count);
  return Response.json({ data });
}
