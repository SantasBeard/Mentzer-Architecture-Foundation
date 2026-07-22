import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/settings/profile-form";
import { NotificationSettings } from "@/components/settings/notification-settings";
import { AppearanceSettings } from "@/components/settings/appearance-settings";
import { SecurityForm } from "@/components/settings/security-form";
import Link from "next/link";
import { CreditCard, User, Bell, Moon, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings — Mentzer HD",
  description: "Manage your profile, appearance, and notification preferences.",
};

const NAV_ITEMS = [
  { href: "#profile", icon: User, label: "Profile" },
  { href: "#appearance", icon: Moon, label: "Appearance" },
  { href: "#notifications", icon: Bell, label: "Notifications" },
  { href: "#security", icon: Lock, label: "Security" },
];

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      plan: true,
      unitSystem: true,
      timezone: true,
      notifyRecovery: true,
      notifyPR: true,
      notifyPlateau: true,
      notifyWeeklySummary: true,
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, appearance, and preferences.
        </p>
      </div>

      {/* Billing shortcut */}
      <Link
        href="/settings/billing"
        className="mb-6 flex items-center justify-between rounded-xl border border-border bg-card px-5 py-3.5 transition-colors hover:bg-accent/50 group"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <CreditCard className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Billing & Plans
            </p>
            <p className="text-xs text-muted-foreground">
              Currently on{" "}
              <span className="font-medium capitalize text-foreground">
                {user.plan.toLowerCase()}
              </span>{" "}
              plan — upgrade for advanced analytics and more.
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-primary group-hover:underline">
          Manage →
        </span>
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sticky sidebar nav on desktop */}
        <aside className="hidden lg:block lg:w-44 lg:shrink-0">
          <nav
            className="sticky top-6 space-y-1"
            aria-label="Settings navigation"
          >
            {NAV_ITEMS.map(({ href, icon: Icon, label }) => (
              <a
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main settings sections */}
        <div className="flex-1 space-y-6">
          <ProfileForm user={user} />
          <AppearanceSettings />
          <NotificationSettings
            initial={{
              notifyRecovery: user.notifyRecovery,
              notifyPR: user.notifyPR,
              notifyPlateau: user.notifyPlateau,
              notifyWeeklySummary: user.notifyWeeklySummary,
            }}
          />
          <SecurityForm />
        </div>
      </div>
    </div>
  );
}
