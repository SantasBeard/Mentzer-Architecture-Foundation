"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Bell, Trophy, TrendingDown, Activity, Newspaper, Info,
  Check, Trash2, CheckCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Notification, NotificationType } from "@prisma/client";

const TYPE_ICON: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  PR_CELEBRATION: Trophy,
  PLATEAU_ALERT: TrendingDown,
  RECOVERY_REMINDER: Activity,
  WEEKLY_SUMMARY: Newspaper,
  SYSTEM: Info,
};

const TYPE_COLOR: Record<NotificationType, string> = {
  PR_CELEBRATION: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  PLATEAU_ALERT: "text-rose-400 bg-rose-400/10 border-rose-400/20",
  RECOVERY_REMINDER: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  WEEKLY_SUMMARY: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  SYSTEM: "text-muted-foreground bg-muted/30 border-border",
};

const TYPE_LABEL: Record<NotificationType, string> = {
  PR_CELEBRATION: "Personal Record",
  PLATEAU_ALERT: "Plateau Alert",
  RECOVERY_REMINDER: "Recovery",
  WEEKLY_SUMMARY: "Weekly Summary",
  SYSTEM: "System",
};

type Tab = "all" | "unread";

interface NotificationsInboxProps {
  initialNotifications: Notification[];
}

export function NotificationsInbox({ initialNotifications }: NotificationsInboxProps) {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [tab, setTab] = useState<Tab>("all");
  const [loading, setLoading] = useState<string | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const visible =
    tab === "unread" ? notifications.filter((n) => !n.read) : notifications;

  async function markRead(id: string) {
    setLoading(id);
    try {
      await fetch(`/api/notifications/${id}`, { method: "PATCH" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
    } catch {
      toast.error("Failed to mark as read");
    } finally {
      setLoading(null);
    }
  }

  async function dismiss(id: string) {
    setLoading(id);
    try {
      await fetch(`/api/notifications/${id}`, { method: "DELETE" });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notification dismissed");
    } catch {
      toast.error("Failed to dismiss");
    } finally {
      setLoading(null);
    }
  }

  async function markAllRead() {
    try {
      await fetch("/api/notifications", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        {/* Tabs */}
        <div
          className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/30 p-0.5"
          role="tablist"
          aria-label="Filter notifications"
        >
          {(["all", "unread"] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                tab === t
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t === "all" ? "All" : "Unread"}
              {t === "unread" && unreadCount > 0 && (
                <span className="rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={markAllRead}
            className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-20 text-center">
          <Bell className="mb-3 h-10 w-10 text-muted-foreground/20" />
          <p className="text-sm font-medium text-foreground">
            {tab === "unread" ? "No unread notifications" : "No notifications yet"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {tab === "unread"
              ? "You're all caught up!"
              : "PR celebrations, plateau alerts, and recovery reminders will appear here."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border" role="list">
            {visible.map((notif) => {
              const Icon = TYPE_ICON[notif.type];
              const color = TYPE_COLOR[notif.type];
              const isProcessing = loading === notif.id;

              return (
                <li
                  key={notif.id}
                  className={cn(
                    "group relative flex items-start gap-4 px-5 py-4 transition-colors hover:bg-muted/20",
                    !notif.read && "bg-primary/[0.03]",
                  )}
                >
                  {/* Unread dot */}
                  {!notif.read && (
                    <span className="absolute left-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-primary" />
                  )}

                  {/* Icon */}
                  <div
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                      color,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                          {TYPE_LABEL[notif.type]}
                        </span>
                        <p className="text-sm font-semibold leading-tight text-foreground">
                          {notif.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground/60">
                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {notif.message}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {!notif.read && (
                      <button
                        onClick={() => markRead(notif.id)}
                        disabled={isProcessing}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                        aria-label="Mark as read"
                        title="Mark as read"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => dismiss(notif.id)}
                      disabled={isProcessing}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                      aria-label="Delete notification"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
