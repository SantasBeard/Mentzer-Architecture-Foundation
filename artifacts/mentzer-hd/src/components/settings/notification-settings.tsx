"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Bell, Trophy, TrendingDown, Activity, Newspaper } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface NotificationSettingsProps {
  initial: {
    notifyRecovery: boolean;
    notifyPR: boolean;
    notifyPlateau: boolean;
    notifyWeeklySummary: boolean;
  };
}

const NOTIFICATION_ITEMS = [
  {
    key: "notifyRecovery" as const,
    icon: Activity,
    label: "Recovery reminders",
    desc: "Alert when your recovery score drops below 40% — rest recommended.",
    color: "text-emerald-400",
  },
  {
    key: "notifyPR" as const,
    icon: Trophy,
    label: "PR celebrations",
    desc: "Notify when you hit a new personal record on any exercise.",
    color: "text-amber-400",
  },
  {
    key: "notifyPlateau" as const,
    icon: TrendingDown,
    label: "Plateau alerts",
    desc: "Flag when an exercise has been stagnant for 3+ sessions.",
    color: "text-rose-400",
  },
  {
    key: "notifyWeeklySummary" as const,
    icon: Newspaper,
    label: "Weekly summary",
    desc: "A digest of your training volume and top lifts each week.",
    color: "text-blue-400",
  },
] as const;

export function NotificationSettings({ initial }: NotificationSettingsProps) {
  const [prefs, setPrefs] = useState(initial);
  const [saving, setSaving] = useState<string | null>(null);

  async function toggle(
    key: keyof typeof initial,
    value: boolean,
  ) {
    setSaving(key);
    const prev = prefs[key];
    setPrefs((p) => ({ ...p, [key]: value })); // optimistic

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Notification preference saved");
    } catch {
      setPrefs((p) => ({ ...p, [key]: prev })); // revert
      toast.error("Failed to save preference");
    } finally {
      setSaving(null);
    }
  }

  return (
    <section
      id="notifications"
      className="rounded-xl border border-border bg-card p-6"
      aria-labelledby="notifications-heading"
    >
      <div className="mb-1 flex items-center gap-2">
        <Bell className="h-4 w-4 text-muted-foreground" />
        <h3
          id="notifications-heading"
          className="font-semibold text-foreground"
        >
          Notifications
        </h3>
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        In-app notifications — no email required.
      </p>

      <div
        className="space-y-5"
        role="group"
        aria-label="Notification preferences"
      >
        {NOTIFICATION_ITEMS.map(({ key, icon: Icon, label, desc, color }) => (
          <div key={key} className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <Label
                  htmlFor={`notify-${key}`}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  {label}
                </Label>
                <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {saving === key && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              )}
              <Switch
                id={`notify-${key}`}
                checked={prefs[key]}
                onCheckedChange={(v) => toggle(key, v)}
                disabled={saving === key}
                aria-label={label}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
