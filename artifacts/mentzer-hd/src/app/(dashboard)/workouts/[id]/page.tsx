import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getWorkout } from "@/lib/services/workout.service";
import { DeleteWorkoutButton } from "@/components/workouts/delete-workout-button";
import { ArrowLeft, Pencil, Clock, Dumbbell } from "lucide-react";
import { format } from "date-fns";

export const metadata: Metadata = { title: "Workout" };

const MUSCLE_COLORS: Record<string, string> = {
  CHEST: "bg-rose-500/15 text-rose-400 border-rose-500/20",
  BACK: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  SHOULDERS: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  TRICEPS: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  BICEPS: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  FOREARMS: "bg-lime-500/15 text-lime-400 border-lime-500/20",
  LEGS: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  GLUTES: "bg-pink-500/15 text-pink-400 border-pink-500/20",
  CALVES: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  CORE: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function WorkoutDetailPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) return notFound();

  const { id } = await params;
  const workout = await getWorkout(id, session.user.id);
  if (!workout) return notFound();

  const startDate = new Date(workout.startedAt);
  const totalSets = workout.exercises.reduce((s, e) => s + e.sets.length, 0);
  const totalVolume = workout.exercises
    .flatMap((e) => e.sets)
    .reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0);

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Breadcrumb + actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm">
          <Link
            href="/workouts"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Workouts
          </Link>
          <span className="text-muted-foreground/40">/</span>
          <span className="font-medium text-foreground truncate max-w-[200px]">
            {workout.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/workouts/${id}/edit`}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
          <DeleteWorkoutButton id={id} />
        </div>
      </div>

      {/* Header card */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground">{workout.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {format(startDate, "EEEE, MMMM d, yyyy")} at{" "}
          {format(startDate, "h:mm a")}
        </p>

        {/* Stats row */}
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <span className="flex items-center gap-1.5">
            <Dumbbell className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">
              {workout.exercises.length}
            </span>{" "}
            <span className="text-muted-foreground">
              exercise{workout.exercises.length !== 1 ? "s" : ""}
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-4 w-4 text-center text-primary font-bold text-xs">S</span>
            <span className="font-semibold text-foreground">{totalSets}</span>{" "}
            <span className="text-muted-foreground">
              set{totalSets !== 1 ? "s" : ""}
            </span>
          </span>
          {totalVolume > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="text-muted-foreground">Volume:</span>
              <span className="font-semibold text-foreground">
                {totalVolume >= 1000
                  ? `${(totalVolume / 1000).toFixed(1)}t`
                  : `${Math.round(totalVolume)} kg`}
              </span>
            </span>
          )}
          {workout.duration && (
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold text-foreground">
                {Math.floor(workout.duration / 60)}m
              </span>
            </span>
          )}
        </div>

        {/* Notes */}
        {workout.notes && (
          <blockquote className="mt-4 rounded-lg border-l-2 border-primary/40 bg-muted/30 pl-4 pr-3 py-2.5 text-sm italic text-muted-foreground">
            {workout.notes}
          </blockquote>
        )}
      </div>

      {/* Exercises */}
      <div className="space-y-4">
        {workout.exercises.map((ex) => {
          const colorClass =
            MUSCLE_COLORS[ex.exercise.muscleGroup] ??
            "bg-muted/50 text-muted-foreground border-border";
          const muscleLabel =
            ex.exercise.muscleGroup.charAt(0) +
            ex.exercise.muscleGroup.slice(1).toLowerCase();

          return (
            <div
              key={ex.id}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              {/* Exercise header */}
              <div className="flex items-center gap-2.5 border-b border-border bg-muted/30 px-5 py-3.5">
                <h3 className="font-semibold text-foreground">
                  {ex.exercise.name}
                </h3>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${colorClass}`}
                >
                  {muscleLabel}
                </span>
              </div>

              {/* Exercise notes */}
              {ex.notes && (
                <p className="px-5 pt-3 text-xs italic text-muted-foreground">
                  {ex.notes}
                </p>
              )}

              {/* Sets table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="px-5 py-2.5 text-left">#</th>
                      <th className="px-3 py-2.5 text-right">Weight</th>
                      <th className="px-3 py-2.5 text-center">Reps</th>
                      <th className="px-3 py-2.5 text-center">Tempo</th>
                      <th className="px-3 py-2.5 text-center">RIR</th>
                      <th className="px-3 py-2.5 text-center">Forced</th>
                      <th className="px-3 py-2.5 text-center">Neg</th>
                      <th className="px-5 py-2.5 text-left">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ex.sets.map((s, si) => (
                      <tr
                        key={s.id}
                        className="border-b border-border/30 last:border-0 transition-colors hover:bg-muted/20"
                      >
                        <td className="px-5 py-2.5 font-medium text-muted-foreground">
                          {si + 1}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums">
                          {s.weight != null ? (
                            <span className="font-medium text-foreground">
                              {s.weight}
                              <span className="text-xs text-muted-foreground ml-0.5">
                                kg
                              </span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground/40">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-center tabular-nums font-medium text-foreground">
                          {s.reps ?? (
                            <span className="text-muted-foreground/40">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono text-xs">
                          {s.tempo ?? (
                            <span className="text-muted-foreground/40">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {s.rir != null ? (
                            <span
                              className={
                                s.rir === 0
                                  ? "font-bold text-primary"
                                  : "text-foreground"
                              }
                            >
                              {s.rir === 0 ? "Failure" : s.rir}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/40">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-center text-muted-foreground">
                          {s.forcedReps && s.forcedReps > 0 ? (
                            <span className="font-medium text-amber-400">
                              +{s.forcedReps}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/40">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {s.negatives ? (
                            <span className="font-bold text-violet-400">✓</span>
                          ) : (
                            <span className="text-muted-foreground/40">—</span>
                          )}
                        </td>
                        <td className="px-5 py-2.5 text-xs text-muted-foreground">
                          {s.notes ?? ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
