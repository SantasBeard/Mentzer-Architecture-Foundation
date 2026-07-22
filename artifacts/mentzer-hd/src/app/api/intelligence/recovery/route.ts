import { auth } from "@/lib/auth";
import { getRecoveryReport } from "@/lib/services/recovery.service";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report = await getRecoveryReport(session.user.id);
  return Response.json({ data: report });
}
