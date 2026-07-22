import { z } from "zod";

// ─── Zod schemas ──────────────────────────────────────────────────────────────

export const setSchema = z.object({
  weight: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).nullable().optional(),
  ),
  reps: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(0).nullable().optional(),
  ),
  tempo: z
    .string()
    .max(20)
    .nullable()
    .optional()
    .transform((v) => v?.trim() || null),
  rir: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(0).max(10).nullable().optional(),
  ),
  forcedReps: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(0).max(20).nullable().optional(),
  ),
  negatives: z.boolean().default(false),
  notes: z
    .string()
    .max(500)
    .nullable()
    .optional()
    .transform((v) => v?.trim() || null),
});

export const exerciseEntrySchema = z.object({
  exerciseId: z.string().min(1),
  exerciseName: z.string(),
  muscleGroup: z.string(),
  equipment: z.string(),
  orderIndex: z.number().int().min(0),
  notes: z
    .string()
    .max(500)
    .nullable()
    .optional()
    .transform((v) => v?.trim() || null),
  sets: z.array(setSchema).min(1, "Add at least one set"),
});

export const workoutFormSchema = z.object({
  name: z.string().min(1, "Workout name is required").max(200),
  notes: z
    .string()
    .max(2000)
    .nullable()
    .optional()
    .transform((v) => v?.trim() || null),
  startedAt: z.string().min(1, "Date is required"),
  exercises: z.array(exerciseEntrySchema),
});

// ─── Inferred types ───────────────────────────────────────────────────────────

export type WorkoutSetValues = z.input<typeof setSchema>;
export type WorkoutExerciseValues = z.input<typeof exerciseEntrySchema>;
export type WorkoutFormValues = z.input<typeof workoutFormSchema>;

// ─── Defaults ─────────────────────────────────────────────────────────────────

export const DEFAULT_SET: WorkoutSetValues = {
  weight: null,
  reps: null,
  tempo: null,
  rir: null,
  forcedReps: null,
  negatives: false,
  notes: null,
};

export function defaultExerciseEntry(
  exerciseId: string,
  exerciseName: string,
  muscleGroup: string,
  equipment: string,
  orderIndex: number,
): WorkoutExerciseValues {
  return {
    exerciseId,
    exerciseName,
    muscleGroup,
    equipment,
    orderIndex,
    notes: null,
    sets: [{ ...DEFAULT_SET }],
  };
}

export function toLocalDateTimeString(date: Date = new Date()): string {
  // Returns "YYYY-MM-DDTHH:mm" in local time for datetime-local inputs
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
