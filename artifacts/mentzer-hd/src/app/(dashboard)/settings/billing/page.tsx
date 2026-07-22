import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSubscription, getInvoices } from "@/lib/services/billing.service";
import { BillingSection } from "@/components/settings/billing-section";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Billing — Mentzer HD",
  description: "Manage your subscription and view invoice history.",
};

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; canceled?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;

  const [user, subscription, invoices] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { plan: true },
    }),
    getSubscription(session.user.id),
    getInvoices(session.user.id),
  ]);

  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl">
      {/* Back link */}
      <Link
        href="/settings"
        className="mb-6 flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to settings
      </Link>

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Billing & Plans</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your subscription and view billing history.
        </p>
      </div>

      {/* Success / cancel banners */}
      {params.success && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3"
        >
          <span className="text-lg">🎉</span>
          <div>
            <p className="text-sm font-semibold text-emerald-400">
              Subscription activated!
            </p>
            <p className="text-xs text-emerald-400/80">
              Welcome to your new plan. Your features are now unlocked.
            </p>
          </div>
        </div>
      )}
      {params.canceled && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3"
        >
          <p className="text-sm font-medium text-amber-400">
            Checkout canceled — no changes were made.
          </p>
        </div>
      )}

      <BillingSection
        currentPlan={user.plan}
        subscription={subscription}
        invoices={invoices}
      />
    </div>
  );
}
