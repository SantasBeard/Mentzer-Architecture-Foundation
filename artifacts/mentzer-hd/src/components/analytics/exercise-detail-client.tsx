"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, BarChart2, Activity, List, Dumbbell } from "lucide-react";
import { cn } from "@/lib/utils";
import { PerformanceSummary } from "@/components/analytics/performance-summary";
import { ChartSkeleton } from "@/components/charts/chart-skeleton";
import type { ExerciseAnalytics } from "@/types/intelligence";

// ─── Lazy chart imports (all ssr: false — recharts needs window) ──────────────

const WeightChart = dynamic(() => import("@/components/charts/weight-chart"), {
  ssr: false,
  loading: () => <ChartSkeleton height={300} />,
});

const VolumeChartLazy = dynamic(
  () =>
    import("@/components/charts/volume-chart").then((m) => ({
      default: m.ExerciseVolumeChart,
    })),
  { ssr: false, loading: () => <ChartSkeleton height={240} /> },
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MUSCLE_COLOR: Record<string, string> = {
  CHEST: "bg-orange-500/20 text-orange-400",
  BACK: "bg-blue-500/20 text-blue-400",
  SHOULDERS: "bg-violet-500/20 text-violet-400",
  TRICEPS: "bg-pink-500/20 text-pink-400",
  BICEPS: "bg-cyan-500/20 text-cyan-400",
  LEGS: "bg-emerald-500/20 text-emerald-400",
  GLUTES: "bg-amber-500/20 text-amber-400",
  CALVES: "bg-lime-500/20 text-lime-400",
  CORE: "bg-red-500/20 text-red-400",
  FOREARMS: "bg-indigo-500/20 text-indigo-400",
};

const MUSCLE_LABEL: Record<string, string> = {
  CHEST: "Chest", BACK: "Back", SHOULDERS: "Shoulders",
  TRICEPS: "Triceps", BICEPS: "Biceps", FOREARMS: "Forearms",
  LEGS: "Legs", GLUTES: "Glutes", CALVES: "Calves", CORE: "Core",
};

function formatVolume(v: number) {
  if (v >= 1000) return `${(v / 1000).toFixed(1)}t`;
  return `${Math.round(v)} kg`;
}

// ─── Tabs ──────────────────────────────────────────────────────────────────────

type Tab = "progression" | "volume" | "history";

const TABS: {
  id: Tab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "progression", label: "Progression", icon: Activity },
  { id: "volume", label: "Volume", icon: BarChart2 },
  { id: "history", label: "Session Log", icon: List },
];

// ─── PR Timeline ──────────────────────────────────────────────────────────────

function PRTimeline({ prs }: { prs: ExerciseAnalytics["prHistory"] }) {
  if (prs.length === 0) return null;
  const reversed = [...prs].reverse();
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <Trophy className="h-4 w-4 text-amber-400" />
        <h3 className="text-sm font-semibold text-foreground">PR History</h3>
        <span className="ml-auto text-xs text-muted-foreground">
          {prs.length} record{prs.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="divide-y divide-border">
        {reversed.map((pr, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500/15">
              <span className="text-[10px] font-bold text-amber-400">
                #{prs.length - i}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {pr.e1rm.toFixed(1)} kg{" "}
                <span className="text-xs font-normal text-muted-foreground">e1RM</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {pr.weight} kg × {pr.reps} reps
              </p>
            </div>
            <p className="shrink-0 text-xs text-muted-foreground">{pr.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Session Log ──────────────────────────────────────────────────────────────

function SessionLog({ data }: { data: ExerciseAnalytics["history"] }) {
  const reversed = [...data].reverse();
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center border-b border-border px-5 py-3.5">
        <h3 className="text-sm font-semibold text-foreground">Session Log</h3>
        <span className="ml-auto text-xs text-muted-foreground">
          {data.length} session{data.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/20">
              {["Date", "Sets", "Best Weight", "Best Reps", "e1RM", "Volume"].map(
                (h) => (
                  <th
                    key={h}
                    className={cn(
                      "px-4 py-2.5 font-semibold text-muted-foreground",
                      h === "Date" ? "text-left pl-5" : "text-right",
                    )}
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reversed.map((row, i) => (
              <tr
                key={i}
                className="group transition-colors hover:bg-muted/10"
              >
                <td className="py-3 pl-5 pr-4 font-medium text-foreground">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/workouts/${row.workoutId}`}
                      className="hover:text-primary transition-colors"
                    >
                      {row.label}
                    </Link>
                    {row.isPR && (
                      <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                        PR
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-muted-foreground">
                  {row.setCount}
                </td>
                <td className="px-4 py-3 text-right text-muted-foreground">
                  {row.bestWeight ? `${row.bestWeight} kg` : "—"}
                </td>
                <td className="px-4 py-3 text-right text-muted-foreground">
                  {row.bestReps ?? "—"}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-foreground">
                  {row.rirAdjustedE1rm
                    ? `${row.rirAdjustedE1rm.toFixed(1)} kg`
                    : row.e1rm
                      ? `${row.e1rm.toFixed(1)} kg`
                      : "—"}
                </td>
                <td className="px-4 py-3 text-right text-muted-foreground">
                  {formatVolume(row.volumeLoad)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function ExerciseDetailClient({
  analytics,
}: {
  analytics: ExerciseAnalytics;
}) {
  const [activeTab, setActiveTab] = useState<Tab>("progression");
  const { exercise, history, prHistory, allTimePR, status, recommendation, consecutivePlateaus } =
    analytics;

  const bestWeight =
    history.length > 0
      ? Math.max(...history.map((h) => h.bestWeight ?? 0))
      : null;
  const bestReps =
    history.length > 0
      ? Math.max(...history.map((h) => h.bestReps ?? 0))
      : null;

  const statCards = [
    {
      label: "All-time PR",
      value: allTimePR ? `${allTimePR.toFixed(1)} kg` : "—",
      sub: "RIR-adjusted e1RM",
    },
    {
      label: "Sessions",
      value: String(analytics.totalSessions),
      sub: `${analytics.totalSets} total sets`,
    },
    {
      label: "Total volume",
      value: formatVolume(analytics.totalVolume),
      sub: `${formatVolume(analytics.avgVolumePerSession)} avg/session`,
    },
    {
      label: "Best set",
      value: bestWeight ? `${bestWeight} kg` : "—",
      sub: bestReps ? `${bestReps} reps` : "",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back link + header */}
      <div>
        <Link
          href="/analytics/exercises"
          className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All exercises
        </Link>

        <div className="flex flex-wrap items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Dumbbell className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {exercise.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  MUSCLE_COLOR[exercise.muscleGroup] ??
                    "bg-muted text-muted-foreground",
                )}
              >
                {MUSCLE_LABEL[exercise.muscleGroup] ?? exercise.muscleGroup}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {exercise.category.toLowerCase()}
              </span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground capitalize">
                {exercise.equipment.toLowerCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((s) => (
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

      {/* Performance summary */}
      <PerformanceSummary
        status={status}
        recommendation={recommendation}
        allTimePR={allTimePR}
        consecutivePlateaus={consecutivePlateaus}
      />

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === "progression" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Weight / E1RM Progression
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  RIR-adjusted estimated 1-rep max across all sessions
                </p>
              </div>
              {allTimePR && (
                <span className="flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-400">
                  <Trophy className="h-3 w-3" />
                  {allTimePR.toFixed(1)} kg PR
                </span>
              )}
            </div>
            {history.length >= 2 ? (
              <WeightChart
                data={history}
                height={300}
                allTimePR={allTimePR ?? undefined}
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border">
                <p className="text-xs text-muted-foreground">
                  Need at least 2 sessions to show progression
                </p>
              </div>
            )}
          </div>
          {prHistory.length > 0 && <PRTimeline prs={prHistory} />}
        </div>
      )}

      {activeTab === "volume" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Volume per Session
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Total load (kg × reps) across all sets per session
            </p>
          </div>
          {history.length >= 1 ? (
            <VolumeChartLazy data={history} height={260} />
          ) : (
            <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border">
              <p className="text-xs text-muted-foreground">No data yet</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && <SessionLog data={history} />}

      {exercise.instructions && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            Exercise Notes
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {exercise.instructions}
          </p>
        </div>
      )}
    </div>
  );
}
