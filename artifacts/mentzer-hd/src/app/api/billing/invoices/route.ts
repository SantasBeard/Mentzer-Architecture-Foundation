import { auth } from "@/lib/auth";
import { getInvoices } from "@/lib/services/billing.service";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const invoices = await getInvoices(session.user.id);
  return Response.json({ invoices });
}
