"use client";

import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Save, Loader2, ArrowLeft, Dumbbell } from "lucide-react";
import Link from "next/link";
import { ExerciseBlock } from "./exercise-block";
import { ExerciseSelector } from "./exercise-selector";
import {
  workoutFormSchema,
  defaultExerciseEntry,
  toLocalDateTimeString,
  type WorkoutFormValues,
} from "@/types/workout-form";
import type { ExerciseData, WorkoutSessionData } from "@/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sessionToFormValues(session: WorkoutSessionData): WorkoutFormValues {
  return {
    name: session.name,
    notes: session.notes ?? "",
    startedAt: toLocalDateTimeString(new Date(session.startedAt)),
    exercises: session.exercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      exerciseName: ex.exercise.name,
      muscleGroup: ex.exercise.muscleGroup,
      equipment: ex.exercise.equipment,
      orderIndex: ex.orderIndex,
      notes: ex.notes ?? "",
      sets: ex.sets.map((s) => ({
        weight: s.weight,
        reps: s.reps,
        tempo: s.tempo,
        rir: s.rir,
        forcedReps: s.forcedReps,
        negatives: s.negatives,
        notes: s.notes,
      })),
    })),
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

interface WorkoutBuilderProps {
  mode: "create" | "edit";
  workoutId?: string;
  initialData?: WorkoutSessionData;
}

export function WorkoutBuilder({
  mode,
  workoutId,
  initialData,
}: WorkoutBuilderProps) {
  const router = useRouter();
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const defaultValues: WorkoutFormValues = initialData
    ? sessionToFormValues(initialData)
    : {
        name: "",
        notes: "",
        startedAt: toLocalDateTimeString(),
        exercises: [],
      };

  const methods = useForm<WorkoutFormValues>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues,
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = methods;

  const {
    fields: exerciseFields,
    append: appendExercise,
    remove: removeExercise,
  } = useFieldArray({ control, name: "exercises" });

  function handleExerciseSelect(exercise: ExerciseData) {
    appendExercise(
      defaultExerciseEntry(
        exercise.id,
        exercise.name,
        exercise.muscleGroup,
        exercise.equipment,
        exerciseFields.length,
      ),
    );
  }

  const onSubmit = async (data: WorkoutFormValues) => {
    setIsSaving(true);

    const payload = {
      name: data.name,
      notes: data.notes || null,
      startedAt: new Date(data.startedAt).toISOString(),
      exercises: data.exercises.map((ex, i) => ({
        exerciseId: ex.exerciseId,
        orderIndex: i,
        notes: ex.notes || null,
        sets: ex.sets.map((s, j) => ({
          setNumber: j + 1,
          weight: s.weight ?? null,
          reps: s.reps ?? null,
          tempo: s.tempo || null,
          rir: s.rir ?? null,
          forcedReps: s.forcedReps ?? null,
          negatives: s.negatives ?? false,
          notes: s.notes || null,
        })),
      })),
    };

    try {
      const url =
        mode === "edit" ? `/api/workouts/${workoutId}` : "/api/workouts";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? "Save failed");
      }

      toast.success(
        mode === "edit" ? "Workout updated!" : "Workout logged! 💪",
      );
      router.push("/workouts");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save workout",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ── Sticky header ─────────────────────────────────────────────── */}
        <div className="sticky top-0 z-20 -mx-4 -mt-2 flex items-center gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6">
          <Link
            href="/workouts"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Workouts
          </Link>
          <span className="text-muted-foreground/40">/</span>
          <span className="text-sm font-medium text-foreground">
            {mode === "edit" ? "Edit workout" : "New workout"}
          </span>
          <div className="ml-auto flex items-center gap-2">
            {mode === "edit" && (
              <span className="text-xs text-muted-foreground">
                {isDirty ? "Unsaved changes" : ""}
              </span>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isSaving ? "Saving…" : "Save workout"}
            </button>
          </div>
        </div>

        {/* ── Workout meta ───────────────────────────────────────────────── */}
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workout name *
            </label>
            <input
              type="text"
              placeholder="e.g. Heavy Duty Session A"
              autoFocus={mode === "create"}
              {...register("name")}
              className="w-full rounded-xl border border-border bg-card px-4 py-3 text-base font-medium text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Date & time
            </label>
            <input
              type="datetime-local"
              {...register("startedAt")}
              className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
            />
          </div>
        </div>

        {/* Session notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Session notes
          </label>
          <textarea
            rows={2}
            placeholder="Overall session notes, how you felt, PR attempts…"
            {...register("notes")}
            className="w-full resize-none rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
          />
        </div>

        {/* ── Exercises ─────────────────────────────────────────────────── */}
        <div className="space-y-3">
          {exerciseFields.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Dumbbell className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                No exercises added yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Add exercises to your session. Each exercise can have multiple
                sets with weight, reps, tempo, and RIR.
              </p>
              <button
                type="button"
                onClick={() => setSelectorOpen(true)}
                className="mt-5 flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add first exercise
              </button>
            </div>
          ) : (
            <>
              {exerciseFields.map((field, i) => (
                <ExerciseBlock
                  key={field.id}
                  exerciseIndex={i}
                  onRemove={() => removeExercise(i)}
                />
              ))}

              {/* Add more exercises */}
              <button
                type="button"
                onClick={() => setSelectorOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Plus className="h-4 w-4" />
                Add exercise
              </button>
            </>
          )}
        </div>

        {/* Exercise selector dialog */}
        <ExerciseSelector
          open={selectorOpen}
          onOpenChange={setSelectorOpen}
          onSelect={handleExerciseSelect}
        />
      </form>
    </FormProvider>
  );
}
