"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Trophy, TrendingUp, TrendingDown, Minus, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProgressionReport, ProgressStatus } from "@/types/intelligence";

// ─── Status badge ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  ProgressStatus,
  { icon: React.ComponentType<{ className?: string }>; color: string; label: string }
> = {
  IMPROVED: { icon: TrendingUp, color: "text-emerald-400", label: "Improved" },
  PLATEAU: { icon: Minus, color: "text-amber-400", label: "Plateau" },
  REGRESSED: { icon: TrendingDown, color: "text-rose-400", label: "Regressed" },
  INSUFFICIENT_DATA: { icon: Minus, color: "text-muted-foreground", label: "New" },
};

const MUSCLE_LABEL: Record<string, string> = {
  CHEST: "Chest", BACK: "Back", SHOULDERS: "Shoulders",
  TRICEPS: "Triceps", BICEPS: "Biceps", FOREARMS: "Forearms",
  LEGS: "Legs", GLUTES: "Glutes", CALVES: "Calves", CORE: "Core",
};

// ─── PR item ──────────────────────────────────────────────────────────────────

interface PRItemProps {
  exerciseName: string;
  muscleGroup: string;
  e1rm: number;
  weight: number;
  reps: number;
  date: string;
}

function PRItem({ exerciseName, muscleGroup, e1rm, weight, reps, date }: PRItemProps) {
  return (
    <div className="flex items-start gap-2.5 py-2.5 border-b border-border/40 last:border-0">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
        <Trophy className="h-3.5 w-3.5 text-amber-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground truncate leading-tight">
          {exerciseName}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {weight} kg × {reps} reps ·{" "}
          <span className="font-medium text-foreground">{e1rm} kg e1RM</span>
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {format(new Date(date), "MMM d, yyyy")} · {MUSCLE_LABEL[muscleGroup] ?? muscleGroup}
        </p>
      </div>
    </div>
  );
}

// ─── Progress summary strip ───────────────────────────────────────────────────

interface ProgressSummaryProps {
  improved: number;
  plateau: number;
  regressed: number;
}

function ProgressSummary({ improved, plateau, regressed }: ProgressSummaryProps) {
  const total = improved + plateau + regressed;
  if (total === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/50 mt-1">
      <div className="text-center">
        <p className="text-base font-bold text-emerald-400">{improved}</p>
        <p className="text-[10px] text-muted-foreground">Improved</p>
      </div>
      <div className="text-center">
        <p className="text-base font-bold text-amber-400">{plateau}</p>
        <p className="text-[10px] text-muted-foreground">Plateau</p>
      </div>
      <div className="text-center">
        <p className="text-base font-bold text-rose-400">{regressed}</p>
        <p className="text-[10px] text-muted-foreground">Regressed</p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface ProgressionPanelProps {
  report: ProgressionReport;
  className?: string;
}

export function ProgressionPanel({ report, className }: ProgressionPanelProps) {
  const withStatus = report.exerciseProgressions.filter(
    (p) => p.status !== "INSUFFICIENT_DATA",
  );
  const improved = withStatus.filter((p) => p.status === "IMPROVED").length;
  const plateau = withStatus.filter((p) => p.status === "PLATEAU").length;
  const regressed = withStatus.filter((p) => p.status === "REGRESSED").length;

  return (
    <div className={cn("rounded-xl border border-border bg-card", className)}>
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-foreground">Personal Records</h3>
        <Link
          href="/workouts"
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          History
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="px-5 py-1">
        {report.recentPRs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Trophy className="h-7 w-7 text-muted-foreground/40 mb-2" />
            <p className="text-xs text-muted-foreground">
              No PRs yet. Log more workouts to start tracking records.
            </p>
          </div>
        ) : (
          <>
            {report.recentPRs.slice(0, 4).map((pr) => (
              <PRItem key={`${pr.exerciseId}-${pr.date}`} {...pr} />
            ))}
          </>
        )}

        <ProgressSummary
          improved={improved}
          plateau={plateau}
          regressed={regressed}
        />
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

export function ProgressionPanelEmpty() {
  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-foreground">Personal Records</h3>
      </div>
      <div className="flex h-28 items-center justify-center px-5">
        <p className="text-xs text-muted-foreground text-center">
          Log workouts to unlock progression tracking
        </p>
      </div>
    </div>
  );
}

// ─── Strength score badge (for stat card) ────────────────────────────────────

interface StrengthScoreBadgeProps {
  score: number;
}

export function StrengthScoreBadge({ score }: StrengthScoreBadgeProps) {
  const color =
    score >= 70
      ? "text-emerald-400"
      : score >= 40
        ? "text-amber-400"
        : "text-muted-foreground";
  return <span className={color}>{score}</span>;
}
