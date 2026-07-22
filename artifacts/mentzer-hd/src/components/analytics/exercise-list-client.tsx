"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Search, ChevronRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const MUSCLE_GROUPS = [
  "ALL", "CHEST", "BACK", "SHOULDERS", "TRICEPS", "BICEPS",
  "LEGS", "GLUTES", "CALVES", "CORE", "FOREARMS",
] as const;

const MUSCLE_LABEL: Record<string, string> = {
  CHEST: "Chest", BACK: "Back", SHOULDERS: "Shoulders",
  TRICEPS: "Triceps", BICEPS: "Biceps", FOREARMS: "Forearms",
  LEGS: "Legs", GLUTES: "Glutes", CALVES: "Calves", CORE: "Core",
};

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

interface LoggedExercise {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  category: string;
  lastSessionDate: string;
  lastSessionLabel: string;
  sessionCount: number;
  bestE1rm: number | null;
}

interface ExerciseListClientProps {
  exercises: LoggedExercise[];
}

export function ExerciseListClient({ exercises }: ExerciseListClientProps) {
  const [query, setQuery] = useState("");
  const [muscleFilter, setMuscleFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      const matchesQuery =
        !query || e.name.toLowerCase().includes(query.toLowerCase());
      const matchesMuscle =
        muscleFilter === "ALL" || e.muscleGroup === muscleFilter;
      return matchesQuery && matchesMuscle;
    });
  }, [exercises, query, muscleFilter]);

  const usedMuscles = useMemo(
    () => [...new Set(exercises.map((e) => e.muscleGroup))],
    [exercises],
  );

  if (exercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 text-4xl">🏋️</div>
        <p className="text-sm font-medium text-foreground">No exercises logged yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Log your first workout to see exercise analytics here.
        </p>
        <Link
          href="/workouts/new"
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          Start a workout
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search + filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises…"
            className="h-9 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {(["ALL", ...usedMuscles] as string[]).map((m) => (
            <button
              key={m}
              onClick={() => setMuscleFilter(m)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors",
                muscleFilter === m
                  ? "bg-primary text-white"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted/60",
              )}
            >
              {m === "ALL" ? "All" : (MUSCLE_LABEL[m] ?? m)}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No exercises match your filters.
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_32px] gap-4 border-b border-border px-5 py-2.5 sm:grid">
            {["Exercise", "Sessions", "Best e1RM", "Last session", ""].map(
              (h) => (
                <span
                  key={h}
                  className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {h}
                </span>
              ),
            )}
          </div>
          <div className="divide-y divide-border">
            {filtered.map((ex) => (
              <Link
                key={ex.exerciseId}
                href={`/analytics/exercises/${ex.exerciseId}`}
                className="group grid grid-cols-1 gap-2 px-5 py-3.5 transition-colors hover:bg-muted/20 sm:grid-cols-[2fr_1fr_1fr_1fr_32px] sm:items-center sm:gap-4"
              >
                {/* Name + badge */}
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {ex.name}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      MUSCLE_COLOR[ex.muscleGroup] ?? "bg-muted text-muted-foreground",
                    )}
                  >
                    {MUSCLE_LABEL[ex.muscleGroup] ?? ex.muscleGroup}
                  </span>
                </div>
                {/* Sessions */}
                <span className="text-sm text-muted-foreground">
                  <span className="mr-1 font-semibold text-foreground sm:hidden">Sessions: </span>
                  {ex.sessionCount}
                </span>
                {/* Best e1RM */}
                <span className="text-sm text-muted-foreground">
                  <span className="mr-1 font-semibold text-foreground sm:hidden">Best e1RM: </span>
                  {ex.bestE1rm ? (
                    <span className="font-semibold text-foreground">
                      {ex.bestE1rm.toFixed(1)} kg
                    </span>
                  ) : (
                    "—"
                  )}
                </span>
                {/* Last session */}
                <span className="text-xs text-muted-foreground">
                  {ex.lastSessionLabel}
                </span>
                {/* Arrow */}
                <ChevronRight className="hidden h-4 w-4 text-muted-foreground/40 group-hover:text-muted-foreground sm:block transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {filtered.length} exercise{filtered.length !== 1 ? "s" : ""}
        {muscleFilter !== "ALL" || query
          ? ` matching filters`
          : ` logged`}
      </p>
    </div>
  );
}
