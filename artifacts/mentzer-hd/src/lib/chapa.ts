import { Chapa } from "chapa-nodejs";

// ─── Client ───────────────────────────────────────────────────────────────────

export const chapa = new Chapa({
  secretKey: process.env.CHAPA_SECRET_KEY ?? "CHASECK_TEST-placeholder",
});

// ─── Plan definitions (prices in ETB — full units, not cents) ─────────────────

export const CHAPA_PLANS = {
  FREE: {
    name: "Free",
    price: { monthly: 0, annual: 0 }, // ETB
    features: [
      "Unlimited workout logging",
      "Basic analytics (30 days)",
      "Recovery engine",
      "49 built-in exercises",
      "Mobile-friendly interface",
    ],
    limits: {
      analyticsHistory: 30,
      customExercises: 5,
    },
  },
  PRO: {
    name: "Pro",
    price: { monthly: 500, annual: 5000 }, // ETB
    features: [
      "Everything in Free",
      "Full analytics history",
      "Exercise progression tracking",
      "Plateau & PR alerts",
      "Unlimited custom exercises",
      "Priority support",
    ],
    limits: {
      analyticsHistory: Infinity,
      customExercises: Infinity,
    },
  },
  ELITE: {
    name: "Elite",
    price: { monthly: 1000, annual: 10000 }, // ETB
    features: [
      "Everything in Pro",
      "Custom programs (coming soon)",
      "Data export (CSV / JSON)",
      "API access (coming soon)",
      "White-glove onboarding",
    ],
    limits: {
      analyticsHistory: Infinity,
      customExercises: Infinity,
    },
  },
} as const;

export type PlanKey = keyof typeof CHAPA_PLANS;
export type BillingInterval = "monthly" | "annual";

export function formatPrice(etb: number): string {
  if (etb === 0) return "Free";
  return `${etb.toLocaleString()} ETB`;
}

/** Build a deterministic tx_ref that encodes user + plan + interval + timestamp */
export function buildTxRef(
  userId: string,
  plan: Exclude<PlanKey, "FREE">,
  interval: BillingInterval,
): string {
  const ts = Date.now();
  return `MHD-${userId.slice(0, 8)}-${plan}-${interval.toUpperCase()}-${ts}`;
}

/** Parse a tx_ref back to its parts — returns null if format doesn't match */
export function parseTxRef(
  txRef: string,
): { plan: Exclude<PlanKey, "FREE">; interval: BillingInterval } | null {
  const match = txRef.match(/^MHD-[^-]+-([A-Z]+)-(MONTHLY|ANNUAL)-\d+$/);
  if (!match) return null;
  const plan = match[1] as Exclude<PlanKey, "FREE">;
  const interval = (match[2].toLowerCase() as BillingInterval) === "annual" ? "annual" : "monthly";
  if (plan !== "PRO" && plan !== "ELITE") return null;
  return { plan, interval };
}

/** Days added to currentPeriodEnd per interval */
export function intervalToDays(interval: BillingInterval): number {
  return interval === "annual" ? 365 : 30;
}
