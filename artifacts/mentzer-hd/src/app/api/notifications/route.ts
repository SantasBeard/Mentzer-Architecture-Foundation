import { auth } from "@/lib/auth";
import {
  getNotifications,
  markAllAsRead,
  getUnreadCount,
} from "@/lib/services/notification.service";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 50);
  const [notifications, unreadCount] = await Promise.all([
    getNotifications(session.user.id, limit),
    getUnreadCount(session.user.id),
  ]);
  return Response.json({ notifications, unreadCount });
}

export async function PATCH() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  await markAllAsRead(session.user.id);
  return Response.json({ success: true });
}
