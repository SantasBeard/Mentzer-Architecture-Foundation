import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import {
  getVolumeHistory,
  getExerciseFrequency,
  getRecoveryHistory,
} from "@/lib/services/analytics.service";
import { getProgressionReport } from "@/lib/services/progression.service";
import { getWorkoutStats } from "@/lib/services/workout.service";
import { AnalyticsOverviewClient } from "@/components/analytics/analytics-overview-client";
import { BarChart2 } from "lucide-react";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const session = await auth();
  const userId = session?.user?.id;

  const empty = {
    weeklyVolume: [],
    monthlyVolume: [],
    recoveryHistory: [],
    frequency: [],
    exerciseProgressions: [],
    stats: {
      totalVolume: 0,
      totalSessions: 0,
      strengthScore: 0,
      weeklyVolume: 0,
      monthlyVolume: 0,
    },
  };

  if (!userId) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <AnalyticsOverviewClient {...empty} />
      </div>
    );
  }

  const [
    weeklyVolume,
    monthlyVolume,
    recoveryHistory,
    frequency,
    progression,
    workoutStats,
  ] = await Promise.all([
    getVolumeHistory(userId, "week", 12),
    getVolumeHistory(userId, "month", 12),
    getRecoveryHistory(userId, 30),
    getExerciseFrequency(userId, 10),
    getProgressionReport(userId),
    getWorkoutStats(userId),
  ]);

  // Compute aggregate stats
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() || 7); // start of ISO week
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const weeklyVol = weeklyVolume[weeklyVolume.length - 1]?.volume ?? 0;
  const monthlyVol = monthlyVolume[monthlyVolume.length - 1]?.volume ?? 0;

  // Total volume: sum all weekly buckets (avoids double-counting)
  const totalVolume = monthlyVolume.reduce((sum, d) => sum + d.volume, 0);

  return (
    <div className="space-y-6">
      <PageHeader totalSessions={workoutStats.totalWorkouts} />
      <AnalyticsOverviewClient
        weeklyVolume={weeklyVolume}
        monthlyVolume={monthlyVolume}
        recoveryHistory={recoveryHistory}
        frequency={frequency}
        exerciseProgressions={progression.exerciseProgressions}
        stats={{
          totalVolume,
          totalSessions: workoutStats.totalWorkouts,
          strengthScore: progression.strengthScore,
          weeklyVolume: weeklyVol,
          monthlyVolume: monthlyVol,
        }}
      />
    </div>
  );
}

function PageHeader({ totalSessions = 0 }: { totalSessions?: number }) {
  return (
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
          <BarChart2 className="h-4.5 w-4.5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground">
            {totalSessions > 0
              ? `Analysing ${totalSessions} workout session${totalSessions !== 1 ? "s" : ""}`
              : "Log workouts to unlock detailed analytics"}
          </p>
        </div>
      </div>
      <Link
        href="/analytics/exercises"
        className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent/50"
      >
        Exercise detail →
      </Link>
    </div>
  );
}
