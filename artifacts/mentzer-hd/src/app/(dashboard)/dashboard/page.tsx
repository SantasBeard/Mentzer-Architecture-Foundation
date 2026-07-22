import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getWorkoutStats, listWorkouts } from "@/lib/services/workout.service";
import { getRecoveryReport } from "@/lib/services/recovery.service";
import { getProgressionReport } from "@/lib/services/progression.service";
import {
  RecoveryPanel,
  RecoveryPanelEmpty,
} from "@/components/dashboard/recovery-panel";
import {
  ProgressionPanel,
  ProgressionPanelEmpty,
} from "@/components/dashboard/progression-panel";
import {
  Dumbbell,
  TrendingUp,
  Target,
  Calendar,
  ArrowUpRight,
  Flame,
  Plus,
  Activity,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

export const metadata: Metadata = { title: "Dashboard" };

function formatVolume(volume: number): string {
  if (volume === 0) return "—";
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}t`;
  return `${Math.round(volume)} kg`;
}

function readinessLabel(score: number): string {
  if (score >= 70) return "Ready to train";
  if (score >= 40) return "Still recovering";
  return "Rest recommended";
}

function strengthLabel(score: number): string {
  if (score >= 80) return "Elite level";
  if (score >= 60) return "Advanced";
  if (score >= 40) return "Intermediate";
  if (score > 0) return "Building base";
  return "Log workouts to unlock";
}

export default async function DashboardPage() {
  const session = await auth();
  const firstName = session?.user?.name?.split(" ")[0] ?? "Athlete";
  const userId = session?.user?.id;

  const [stats, recent, recovery, progression] = userId
    ? await Promise.all([
        getWorkoutStats(userId),
        listWorkouts(userId, 1, 5),
        getRecoveryReport(userId),
        getProgressionReport(userId),
      ])
    : [
        { totalWorkouts: 0, workoutsThisWeek: 0, lastWorkoutAt: null },
        { data: [] },
        null,
        null,
      ];

  const hasHistory = stats.totalWorkouts > 0;

  const STAT_CARDS = [
    {
      label: "Total Workouts",
      value: hasHistory ? String(stats.totalWorkouts) : "—",
      change: stats.lastWorkoutAt
        ? `Last: ${formatDistanceToNow(new Date(stats.lastWorkoutAt), { addSuffix: true })}`
        : "No workouts logged yet",
      icon: Dumbbell,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "This Week",
      value: stats.workoutsThisWeek > 0 ? String(stats.workoutsThisWeek) : "—",
      change:
        stats.workoutsThisWeek > 0
          ? `session${stats.workoutsThisWeek !== 1 ? "s" : ""} so far`
          : "Start your first session",
      icon: Flame,
      color: "text-orange-400",
      bg: "bg-orange-400/10",
    },
    {
      label: "Strength Score",
      value:
        progression && progression.strengthScore > 0
          ? String(progression.strengthScore)
          : "—",
      change:
        progression && progression.strengthScore > 0
          ? strengthLabel(progression.strengthScore)
          : "Log workouts to unlock",
      icon: TrendingUp,
      color:
        progression && progression.strengthScore >= 60
          ? "text-emerald-400"
          : "text-emerald-400",
      bg: "bg-emerald-400/10",
    },
    {
      label: "Readiness",
      value:
        recovery && hasHistory ? `${recovery.readinessScore}%` : "—",
      change:
        recovery && hasHistory
          ? readinessLabel(recovery.readinessScore)
          : "Complete a workout to start",
      icon: Target,
      color:
        recovery && recovery.readinessScore >= 70
          ? "text-emerald-400"
          : recovery && recovery.readinessScore >= 40
            ? "text-amber-400"
            : "text-rose-400",
      bg:
        recovery && recovery.readinessScore >= 70
          ? "bg-emerald-400/10"
          : recovery && recovery.readinessScore >= 40
            ? "bg-amber-400/10"
            : "bg-rose-400/10",
    },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s an overview of your training performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <Link
            href="/workouts/new"
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Log workout
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md hover:shadow-black/10"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {card.label}
              </span>
              <div className={`rounded-lg p-1.5 ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold text-foreground">{card.value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {card.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent workouts — full width on mobile, 2/3 on desktop */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="font-semibold text-foreground">Recent Workouts</h3>
              <Link
                href="/workouts"
                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                View all
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            {recent.data.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <Dumbbell className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  No workouts yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Log your first Heavy Duty session to see your workout history
                  here.
                </p>
                <Link
                  href="/workouts/new"
                  className="mt-4 flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Start workout
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recent.data.map((w) => {
                  // Check if this workout has any PRs from the progression report
                  const hasPR =
                    progression?.recentPRs.some(
                      (pr) =>
                        pr.date.startsWith(w.startedAt.substring(0, 10)),
                    ) ?? false;

                  return (
                    <Link
                      key={w.id}
                      href={`/workouts/${w.id}`}
                      className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/30"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <Dumbbell className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {w.name}
                          </p>
                          {hasPR && (
                            <span className="shrink-0 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                              PR
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {w.exerciseCount} exercise
                          {w.exerciseCount !== 1 ? "s" : ""} ·{" "}
                          {w.setCount} set{w.setCount !== 1 ? "s" : ""} ·{" "}
                          {formatVolume(w.totalVolume)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-medium text-foreground">
                          {format(new Date(w.startedAt), "MMM d")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(w.startedAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Progression report panel — below recent workouts on desktop */}
          {progression ? (
            <div className="mt-6">
              <ProgressionPanel report={progression} />
            </div>
          ) : (
            <div className="mt-6">
              <ProgressionPanelEmpty />
            </div>
          )}
        </div>

        {/* Sidebar: recovery + quick insights */}
        <div className="space-y-4">
          {/* Recovery intelligence panel */}
          {recovery ? (
            <RecoveryPanel report={recovery} />
          ) : (
            <RecoveryPanelEmpty />
          )}

          {/* Exercise trend summary */}
          {progression && progression.exerciseProgressions.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">
                  Exercise Trends
                </h3>
                <Link
                  href="/analytics"
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Full analytics
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-2">
                {progression.exerciseProgressions
                  .filter((p) => p.status !== "INSUFFICIENT_DATA")
                  .slice(0, 5)
                  .map((prog) => {
                    const isImproved = prog.status === "IMPROVED";
                    const isRegressed = prog.status === "REGRESSED";
                    return (
                      <div
                        key={prog.exerciseId}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate text-muted-foreground flex-1">
                          {prog.exerciseName}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {prog.e1rmChangePct !== null && (
                            <span
                              className={
                                isImproved
                                  ? "text-emerald-400 font-semibold"
                                  : isRegressed
                                    ? "text-rose-400 font-semibold"
                                    : "text-amber-400 font-semibold"
                              }
                            >
                              {prog.e1rmChangePct > 0 ? "+" : ""}
                              {prog.e1rmChangePct.toFixed(1)}%
                            </span>
                          )}
                          <span
                            className={
                              isImproved
                                ? "text-emerald-400"
                                : isRegressed
                                  ? "text-rose-400"
                                  : "text-amber-400"
                            }
                          >
                            {isImproved ? "↑" : isRegressed ? "↓" : "→"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
