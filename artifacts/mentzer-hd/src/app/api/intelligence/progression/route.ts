import { auth } from "@/lib/auth";
import { getProgressionReport } from "@/lib/services/progression.service";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report = await getProgressionReport(session.user.id);
  return Response.json({ data: report });
}
