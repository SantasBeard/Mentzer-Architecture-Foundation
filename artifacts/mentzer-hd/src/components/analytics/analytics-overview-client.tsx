"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChartSkeleton } from "@/components/charts/chart-skeleton";
import type {
  VolumeDataPoint,
  RecoveryDataPoint,
  ExerciseFrequencyPoint,
  ExerciseProgression,
} from "@/types/intelligence";

// ─── Lazy chart imports ───────────────────────────────────────────────────────

const VolumeBarChart = dynamic(
  () => import("@/components/charts/volume-chart"),
  { ssr: false, loading: () => <ChartSkeleton height={220} /> },
);

const RecoveryAreaChart = dynamic(
  () => import("@/components/charts/area-chart"),
  { ssr: false, loading: () => <ChartSkeleton height={220} /> },
);

const FrequencyChart = dynamic(
  () => import("@/components/charts/frequency-chart"),
  { ssr: false, loading: () => <ChartSkeleton height={240} /> },
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatVolume(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M kg`;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}t`;
  return `${Math.round(v)} kg`;
}

const STATUS_ICON = {
  IMPROVED: TrendingUp,
  PLATEAU: Minus,
  REGRESSED: TrendingDown,
  INSUFFICIENT_DATA: Minus,
};
const STATUS_COLOR = {
  IMPROVED: "text-emerald-400",
  PLATEAU: "text-amber-400",
  REGRESSED: "text-rose-400",
  INSUFFICIENT_DATA: "text-muted-foreground",
};

const MUSCLE_LABEL: Record<string, string> = {
  CHEST: "Chest", BACK: "Back", SHOULDERS: "Shoulders",
  TRICEPS: "Triceps", BICEPS: "Biceps", FOREARMS: "Forearms",
  LEGS: "Legs", GLUTES: "Glutes", CALVES: "Calves", CORE: "Core",
};

// ─── Section wrapper ──────────────────────────────────────────────────────────

function ChartCard({
  title,
  subtitle,
  children,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

// ─── Empty chart state ────────────────────────────────────────────────────────

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border">
      <p className="text-xs text-muted-foreground">{message}</p>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface OverviewProps {
  weeklyVolume: VolumeDataPoint[];
  monthlyVolume: VolumeDataPoint[];
  recoveryHistory: RecoveryDataPoint[];
  frequency: ExerciseFrequencyPoint[];
  exerciseProgressions: ExerciseProgression[];
  stats: {
    totalVolume: number;
    totalSessions: number;
    strengthScore: number;
    weeklyVolume: number;
    monthlyVolume: number;
  };
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AnalyticsOverviewClient({
  weeklyVolume,
  monthlyVolume,
  recoveryHistory,
  frequency,
  exerciseProgressions,
  stats,
}: OverviewProps) {
  const hasData = stats.totalSessions > 0;
  const withStatus = exerciseProgressions.filter(
    (p) => p.status !== "INSUFFICIENT_DATA",
  );
  const improved = withStatus.filter((p) => p.status === "IMPROVED").length;
  const plateau = withStatus.filter((p) => p.status === "PLATEAU").length;
  const regressed = withStatus.filter((p) => p.status === "REGRESSED").length;

  const overviewStats = [
    {
      label: "Total Volume",
      value: stats.totalVolume > 0 ? formatVolume(stats.totalVolume) : "—",
      sub: "all time",
    },
    {
      label: "This Month",
      value: stats.monthlyVolume > 0 ? formatVolume(stats.monthlyVolume) : "—",
      sub: "monthly volume",
    },
    {
      label: "This Week",
      value: stats.weeklyVolume > 0 ? formatVolume(stats.weeklyVolume) : "—",
      sub: "weekly volume",
    },
    {
      label: "Strength Score",
      value: stats.strengthScore > 0 ? String(stats.strengthScore) : "—",
      sub: "vs. benchmarks",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Aggregate stat row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {overviewStats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {s.label}
            </p>
            <p className="mt-1.5 text-xl font-bold text-foreground">{s.value}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Volume charts — side by side on desktop */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Weekly Volume"
          subtitle="Total load (kg·reps) per week — last 12 weeks"
        >
          {weeklyVolume.some((d) => d.volume > 0) ? (
            <VolumeBarChart data={weeklyVolume} height={220} />
          ) : (
            <EmptyChart message="Log workouts to see weekly volume" />
          )}
        </ChartCard>

        <ChartCard
          title="Monthly Volume"
          subtitle="Total load (kg·reps) per month — last 12 months"
          action={
            <span className="text-xs text-muted-foreground">
              {stats.totalSessions} session{stats.totalSessions !== 1 ? "s" : ""}
            </span>
          }
        >
          {monthlyVolume.some((d) => d.volume > 0) ? (
            <VolumeBarChart data={monthlyVolume} height={220} color="#3b82f6" />
          ) : (
            <EmptyChart message="Log workouts to see monthly volume" />
          )}
        </ChartCard>
      </div>

      {/* Recovery history — full width */}
      <ChartCard
        title="Recovery & Readiness Trends"
        subtitle="Daily scores over the last 30 days — based on training load and rest patterns"
      >
        {recoveryHistory.some(
          (d) => d.recoveryScore < 99 || d.readinessScore < 99,
        ) ? (
          <RecoveryAreaChart
            data={recoveryHistory}
            height={240}
            showRecovery
            showReadiness
          />
        ) : (
          <EmptyChart message="Log workouts to see recovery trends" />
        )}
      </ChartCard>

      {/* Frequency + progression side by side */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Exercise frequency */}
        <ChartCard
          title="Exercise Frequency"
          subtitle="Most-logged exercises"
          action={
            <Link
              href="/analytics/exercises"
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              All exercises
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        >
          {frequency.length > 0 ? (
            <FrequencyChart
              data={frequency}
              height={Math.max(200, frequency.length * 34)}
            />
          ) : (
            <EmptyChart message="Log workouts to see exercise frequency" />
          )}
        </ChartCard>

        {/* Progression summary */}
        <ChartCard
          title="Progression Summary"
          subtitle={`${withStatus.length} exercise${withStatus.length !== 1 ? "s" : ""} with enough data to analyse`}
          action={
            <Link
              href="/analytics/exercises"
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Details
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        >
          {withStatus.length === 0 ? (
            <EmptyChart message="Log multiple sessions per exercise to see trends" />
          ) : (
            <div className="space-y-3">
              {/* Summary pills */}
              <div className="flex gap-3">
                {[
                  { count: improved, label: "Improved", color: "text-emerald-400 bg-emerald-400/10" },
                  { count: plateau, label: "Plateau", color: "text-amber-400 bg-amber-400/10" },
                  { count: regressed, label: "Regressed", color: "text-rose-400 bg-rose-400/10" },
                ].map(({ count, label, color }) => (
                  <div
                    key={label}
                    className={cn("flex-1 rounded-lg px-3 py-2.5 text-center", color.split(" ")[1])}
                  >
                    <p className={cn("text-xl font-bold", color.split(" ")[0])}>{count}</p>
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>

              {/* Exercise list */}
              <div className="space-y-0 rounded-lg border border-border overflow-hidden">
                {exerciseProgressions
                  .filter((p) => p.status !== "INSUFFICIENT_DATA")
                  .slice(0, 6)
                  .map((prog) => {
                    const Icon = STATUS_ICON[prog.status];
                    return (
                      <Link
                        key={prog.exerciseId}
                        href={`/analytics/exercises/${prog.exerciseId}`}
                        className="flex items-center gap-3 border-b border-border/50 px-3 py-2.5 transition-colors last:border-0 hover:bg-muted/20"
                      >
                        <Icon
                          className={cn(
                            "h-3.5 w-3.5 shrink-0",
                            STATUS_COLOR[prog.status],
                          )}
                        />
                        <span className="flex-1 truncate text-xs text-foreground">
                          {prog.exerciseName}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {MUSCLE_LABEL[prog.muscleGroup] ?? prog.muscleGroup}
                        </span>
                        {prog.e1rmChangePct !== null && (
                          <span
                            className={cn(
                              "text-[11px] font-semibold tabular-nums",
                              STATUS_COLOR[prog.status],
                            )}
                          >
                            {prog.e1rmChangePct > 0 ? "+" : ""}
                            {prog.e1rmChangePct.toFixed(1)}%
                          </span>
                        )}
                      </Link>
                    );
                  })}
              </div>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
