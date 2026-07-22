"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Loader2, CreditCard, Check, Zap, Crown, RefreshCw, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CHAPA_PLANS, formatPrice } from "@/lib/chapa";
import type { Plan, Subscription, Invoice } from "@prisma/client";

interface BillingSectionProps {
  currentPlan: Plan;
  subscription: Subscription | null;
  invoices: Invoice[];
}

const PLAN_ORDER: Plan[] = ["FREE", "PRO", "ELITE"];

const PLAN_ICONS = {
  FREE: CreditCard,
  PRO: Zap,
  ELITE: Crown,
};

const PLAN_COLORS = {
  FREE: "border-border bg-card",
  PRO: "border-primary/40 bg-primary/5",
  ELITE: "border-amber-400/40 bg-amber-400/5",
};

type BillingInterval = "monthly" | "annual";

export function BillingSection({
  currentPlan,
  subscription,
  invoices,
}: BillingSectionProps) {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [loadingCancel, setLoadingCancel] = useState(false);

  // If we land on this page with ?tx_ref=... after Chapa redirect, verify the payment
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const txRef = params.get("tx_ref");
    const success = params.get("success");
    if (txRef && success) {
      fetch("/api/billing/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txRef }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.success) {
            // Remove query params and reload so new plan data shows
            window.history.replaceState({}, "", "/settings/billing?success=1");
            window.location.reload();
          }
        })
        .catch(() => null);
    }
  }, []);

  async function handleUpgrade(plan: "PRO" | "ELITE") {
    setLoadingPlan(plan);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, interval }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start checkout");
    } finally {
      setLoadingPlan(null);
    }
  }

  async function handleCancel() {
    if (!confirm("Are you sure you want to cancel? Your plan stays active until the end of the current period.")) return;
    setLoadingCancel(true);
    try {
      const res = await fetch("/api/billing/cancel", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Cancellation failed");
      toast.success("Subscription cancelled — active until period end.");
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel subscription");
    } finally {
      setLoadingCancel(false);
    }
  }

  async function handleRenew(plan: "PRO" | "ELITE", currentInterval: "MONTH" | "YEAR") {
    const billingInterval: BillingInterval = currentInterval === "YEAR" ? "annual" : "monthly";
    setLoadingPlan("renew");
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, interval: billingInterval }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start renewal");
    } finally {
      setLoadingPlan(null);
    }
  }

  const isActive =
    subscription &&
    subscription.status === "ACTIVE" &&
    new Date(subscription.currentPeriodEnd) > new Date();

  const isExpired =
    subscription &&
    (subscription.status === "CANCELED" ||
      new Date(subscription.currentPeriodEnd) <= new Date());

  return (
    <section id="billing" className="space-y-6" aria-labelledby="billing-heading">
      {/* ── Active subscription summary ─────────────────────── */}
      {isActive && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 id="billing-heading" className="mb-1 font-semibold text-foreground">
            Billing & Plan
          </h3>
          <p className="mb-6 text-sm text-muted-foreground">
            Manage your subscription.
          </p>

          <div className="flex items-start justify-between gap-4 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {CHAPA_PLANS[currentPlan].name} Plan
                {subscription.cancelAtPeriodEnd && (
                  <span className="ml-2 rounded-full bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                    CANCELS
                  </span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {subscription.cancelAtPeriodEnd
                  ? `Access until ${format(new Date(subscription.currentPeriodEnd), "MMM d, yyyy")}`
                  : `Expires ${format(new Date(subscription.currentPeriodEnd), "MMM d, yyyy")}`}
                {" · "}
                {subscription.interval === "MONTH" ? "Monthly" : "Annual"} billing
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Chapa payments do not auto-renew — you'll need to renew manually before expiry.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              {!subscription.cancelAtPeriodEnd && currentPlan !== "FREE" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRenew(currentPlan as "PRO" | "ELITE", subscription.interval)}
                  disabled={loadingPlan === "renew"}
                >
                  {loadingPlan === "renew" ? (
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-3.5 w-3.5" />
                  )}
                  Renew
                </Button>
              )}
              {!subscription.cancelAtPeriodEnd && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCancel}
                  disabled={loadingCancel}
                  className="text-muted-foreground hover:text-rose-400"
                >
                  {loadingCancel ? (
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <XCircle className="mr-2 h-3.5 w-3.5" />
                  )}
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Plan cards (shown for Free users OR expired subscribers) ── */}
      {(!isActive || isExpired) && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 id="billing-heading" className="mb-1 font-semibold text-foreground">
            Billing & Plan
          </h3>
          <p className="mb-6 text-sm text-muted-foreground">
            {isExpired
              ? "Your subscription has expired. Reactivate to restore your features."
              : "Choose a plan to unlock full features. Pay via Chapa (telebirr, CBE Birr, and more)."}
          </p>

          {/* Billing interval toggle */}
          <div
            className="mb-5 flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-1 w-fit"
            role="group"
            aria-label="Billing interval"
          >
            {(["monthly", "annual"] as const).map((i) => (
              <button
                key={i}
                onClick={() => setInterval(i)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  interval === i
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-pressed={interval === i}
              >
                {i === "monthly" ? "Monthly" : "Annual"}
                {i === "annual" && (
                  <span className="ml-1 rounded-full bg-emerald-500/15 px-1 text-[9px] font-bold text-emerald-400">
                    -17%
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Plan cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {PLAN_ORDER.map((plan) => {
              const cfg = CHAPA_PLANS[plan];
              const Icon = PLAN_ICONS[plan];
              const isCurrent = plan === currentPlan && isActive;
              const canUpgrade = plan !== "FREE" && !isCurrent;
              const price = cfg.price[interval];

              return (
                <div
                  key={plan}
                  className={cn(
                    "relative flex flex-col rounded-xl border-2 p-4 transition-all",
                    PLAN_COLORS[plan],
                    isCurrent && "ring-2 ring-primary/30",
                  )}
                >
                  {isCurrent && (
                    <span className="absolute -top-2.5 left-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                      CURRENT
                    </span>
                  )}
                  {plan === "PRO" && !isCurrent && (
                    <span className="absolute -top-2.5 left-3 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black">
                      POPULAR
                    </span>
                  )}
                  <div className="mb-3 flex items-center gap-2">
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        plan === "FREE"
                          ? "text-muted-foreground"
                          : plan === "PRO"
                          ? "text-primary"
                          : "text-amber-400",
                      )}
                    />
                    <span className="text-sm font-bold text-foreground">{cfg.name}</span>
                  </div>

                  <div className="mb-1">
                    <span className="text-2xl font-bold text-foreground">
                      {plan === "FREE" ? "Free" : `${price.toLocaleString()}`}
                    </span>
                    {price > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {" "}ETB/{interval === "monthly" ? "mo" : "yr"}
                      </span>
                    )}
                  </div>

                  <ul className="mb-4 mt-3 flex-1 space-y-1.5" role="list">
                    {cfg.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-1.5 text-xs text-muted-foreground"
                      >
                        <Check
                          className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400"
                          aria-hidden
                        />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {canUpgrade && (
                    <Button
                      size="sm"
                      variant={plan === "PRO" ? "default" : "outline"}
                      onClick={() => handleUpgrade(plan as "PRO" | "ELITE")}
                      disabled={loadingPlan === plan}
                      className="w-full"
                      aria-label={`${isExpired ? "Reactivate" : "Upgrade to"} ${cfg.name}`}
                    >
                      {loadingPlan === plan ? (
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      ) : null}
                      {loadingPlan === plan
                        ? "Redirecting…"
                        : isExpired
                        ? `Reactivate ${cfg.name}`
                        : `Upgrade to ${cfg.name}`}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Payments processed by{" "}
            <a
              href="https://chapa.co"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              Chapa
            </a>
            {" "}· telebirr, CBE Birr, Amole, and more
          </p>
        </div>
      )}

      {/* ── Invoice history ────────────────────────────────────── */}
      {invoices.length > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="border-b border-border px-6 py-4">
            <h4 className="text-sm font-semibold text-foreground">Payment history</h4>
          </div>
          <div className="divide-y divide-border">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center gap-4 px-6 py-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/40">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {inv.amountPaid.toLocaleString()} {inv.currency}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(inv.createdAt), "MMM d, yyyy")}
                    {inv.description && ` · ${inv.description}`}
                    {" · "}
                    <span
                      className={cn(
                        "capitalize",
                        inv.status === "PAID" ? "text-emerald-400" : "text-amber-400",
                      )}
                    >
                      {inv.status.toLowerCase()}
                    </span>
                  </p>
                </div>
                <p className="shrink-0 font-mono text-[10px] text-muted-foreground/60 hidden sm:block">
                  {inv.chapaTxRef.slice(-12)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
