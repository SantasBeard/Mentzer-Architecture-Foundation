import { auth } from "@/lib/auth";
import { getSubscription } from "@/lib/services/billing.service";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const subscription = await getSubscription(session.user.id);
  return Response.json({ subscription });
}
