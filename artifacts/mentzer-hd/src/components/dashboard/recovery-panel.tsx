"use client";

import { format, formatDistanceToNow, isToday, isTomorrow } from "date-fns";
import { cn } from "@/lib/utils";
import type { RecoveryReport } from "@/types/intelligence";

// ─── Readiness ring ───────────────────────────────────────────────────────────

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function readinessColor(score: number) {
  if (score >= 70) return { stroke: "#10b981", text: "text-emerald-400", label: "Ready" };
  if (score >= 40) return { stroke: "#f59e0b", text: "text-amber-400", label: "Recovering" };
  return { stroke: "#f43f5e", text: "text-rose-400", label: "Fatigued" };
}

interface ReadinessRingProps {
  score: number;
  size?: number;
}

function ReadinessRing({ score, size = 100 }: ReadinessRingProps) {
  const color = readinessColor(score);
  const offset = RING_CIRCUMFERENCE * (1 - score / 100);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="-rotate-90"
        aria-hidden
      >
        {/* Track */}
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          className="text-border"
        />
        {/* Progress */}
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          stroke={color.stroke}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {/* Label inside ring */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-xl font-bold tabular-nums", color.text)}>
          {score}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
          {color.label}
        </span>
      </div>
    </div>
  );
}

// ─── Fatigue bar ──────────────────────────────────────────────────────────────

const MUSCLE_LABEL: Record<string, string> = {
  CHEST: "Chest",
  BACK: "Back",
  SHOULDERS: "Shoulders",
  TRICEPS: "Triceps",
  BICEPS: "Biceps",
  FOREARMS: "Forearms",
  LEGS: "Legs",
  GLUTES: "Glutes",
  CALVES: "Calves",
  CORE: "Core",
};

function fatigueBarColor(score: number): string {
  if (score >= 70) return "bg-rose-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-emerald-500";
}

interface FatigueBarProps {
  muscleGroup: string;
  fatigueScore: number;
}

function FatigueBar({ muscleGroup, fatigueScore }: FatigueBarProps) {
  return (
    <div className="grid grid-cols-[64px_1fr_32px] items-center gap-2 text-xs">
      <span className="text-muted-foreground truncate">
        {MUSCLE_LABEL[muscleGroup] ?? muscleGroup}
      </span>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-500", fatigueBarColor(fatigueScore))}
          style={{ width: `${fatigueScore}%` }}
        />
      </div>
      <span className="text-right tabular-nums text-muted-foreground">
        {fatigueScore}%
      </span>
    </div>
  );
}

// ─── Recommended date label ───────────────────────────────────────────────────

function formatRecommendedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  const days = Math.round(
    (date.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (days <= 6) return format(date, "EEEE"); // weekday name
  return format(date, "MMM d");
}

// ─── Main component ───────────────────────────────────────────────────────────

interface RecoveryPanelProps {
  report: RecoveryReport;
  className?: string;
}

export function RecoveryPanel({ report, className }: RecoveryPanelProps) {
  const color = readinessColor(report.readinessScore);
  const nextDateLabel = formatRecommendedDate(report.nextRecommendedDate);
  const lastGeneratedLabel = formatDistanceToNow(new Date(report.generatedAt), {
    addSuffix: true,
  });

  // Show top 4 fatigued muscles only
  const topMuscles = report.muscleGroupFatigue.slice(0, 4);

  return (
    <div className={cn("rounded-xl border border-border bg-card p-5", className)}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Recovery</h3>
        <span className={cn("text-xs font-semibold", color.text)}>
          {color.label}
        </span>
      </div>

      {/* Ring + next session */}
      <div className="flex items-center gap-4 mb-4">
        <ReadinessRing score={report.readinessScore} size={88} />
        <div className="flex-1 space-y-2.5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Next session
            </p>
            <p className="text-base font-bold text-foreground mt-0.5">
              {nextDateLabel}
            </p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(report.nextRecommendedDate), "h:mm a")}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-muted-foreground">Recovery</p>
              <p className="font-semibold text-foreground">
                {report.recoveryScore}%
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Fatigue</p>
              <p className="font-semibold text-foreground">
                {report.fatigueScore}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Muscle fatigue bars */}
      {topMuscles.length > 0 ? (
        <div className="space-y-2 pt-3 border-t border-border/50">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Muscle fatigue
          </p>
          {topMuscles.map((m) => (
            <FatigueBar
              key={m.muscleGroup}
              muscleGroup={m.muscleGroup}
              fatigueScore={m.fatigueScore}
            />
          ))}
        </div>
      ) : (
        <div className="pt-3 border-t border-border/50">
          <p className="text-xs text-muted-foreground text-center py-2">
            No recent training data
          </p>
        </div>
      )}

      {/* Footer */}
      <p className="mt-3 text-[10px] text-muted-foreground/60">
        Calculated {lastGeneratedLabel} · {report.workoutsAnalyzed} session
        {report.workoutsAnalyzed !== 1 ? "s" : ""} analysed
      </p>
    </div>
  );
}

// ─── Empty state (no workout history) ────────────────────────────────────────

export function RecoveryPanelEmpty() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-3 text-sm font-semibold text-foreground">Recovery</h3>
      <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-border">
        <p className="text-xs text-muted-foreground text-center px-4">
          Log your first workout to unlock recovery intelligence
        </p>
      </div>
    </div>
  );
}
