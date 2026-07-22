import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getNotifications } from "@/lib/services/notification.service";
import { NotificationsInbox } from "@/components/notifications/notifications-inbox";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notifications — Mentzer HD",
  description: "Your training alerts and updates.",
};

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const notifications = await getNotifications(session.user.id, 50);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          PR celebrations, plateau alerts, and recovery reminders.
        </p>
      </div>
      <NotificationsInbox initialNotifications={notifications} />
    </div>
  );
}
