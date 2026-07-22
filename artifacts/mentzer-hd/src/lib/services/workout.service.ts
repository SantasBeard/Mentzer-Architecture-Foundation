import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

// ─── Input types ──────────────────────────────────────────────────────────────

export interface SetInput {
  setNumber: number;
  weight?: number | null;
  reps?: number | null;
  tempo?: string | null;
  rir?: number | null;
  forcedReps?: number | null;
  negatives?: boolean;
  notes?: string | null;
}

export interface ExerciseInput {
  exerciseId: string;
  orderIndex: number;
  notes?: string | null;
  sets: SetInput[];
}

export interface WorkoutInput {
  name: string;
  notes?: string | null;
  startedAt: string;
  exercises: ExerciseInput[];
}

// ─── Prisma include + payload type ───────────────────────────────────────────

const WORKOUT_INCLUDE = {
  exercises: {
    include: {
      exercise: true,
      sets: { orderBy: { setNumber: "asc" as const } },
    },
    orderBy: { orderIndex: "asc" as const },
  },
} as const;

type SessionWithDetails = Prisma.WorkoutSessionGetPayload<{
  include: typeof WORKOUT_INCLUDE;
}>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeVolume(
  sets: Array<{ weight: number | null; reps: number | null }>,
): number {
  return sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0);
}

function buildExerciseCreate(exercises: ExerciseInput[]) {
  return exercises.map((ex, i) => ({
    exerciseId: ex.exerciseId,
    orderIndex: ex.orderIndex ?? i,
    notes: ex.notes ?? null,
    sets: {
      create: ex.sets.map((s, j) => ({
        setNumber: s.setNumber ?? j + 1,
        weight: s.weight ?? null,
        reps: s.reps ?? null,
        tempo: s.tempo ?? null,
        rir: s.rir ?? null,
        forcedReps: s.forcedReps ?? null,
        negatives: s.negatives ?? false,
        notes: s.notes ?? null,
      })),
    },
  }));
}

function serializeSession(session: SessionWithDetails) {
  return {
    id: session.id,
    name: session.name,
    notes: session.notes,
    startedAt: session.startedAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    duration: session.duration,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
    exercises: session.exercises.map((e) => ({
      id: e.id,
      exerciseId: e.exerciseId,
      orderIndex: e.orderIndex,
      notes: e.notes,
      exercise: {
        id: e.exercise.id,
        name: e.exercise.name,
        category: e.exercise.category as string,
        muscleGroup: e.exercise.muscleGroup as string,
        equipment: e.exercise.equipment as string,
        instructions: e.exercise.instructions,
        isSystem: e.exercise.isSystem,
        userId: e.exercise.userId,
      },
      sets: e.sets.map((s) => ({
        id: s.id,
        setNumber: s.setNumber,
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

function toSummary(session: SessionWithDetails) {
  const allSets = session.exercises.flatMap((e) => e.sets);
  return {
    id: session.id,
    name: session.name,
    notes: session.notes,
    startedAt: session.startedAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    duration: session.duration,
    exerciseCount: session.exercises.length,
    setCount: allSets.length,
    totalVolume: computeVolume(allSets),
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
  };
}

// ─── List workouts ────────────────────────────────────────────────────────────

export async function listWorkouts(userId: string, page = 1, pageSize = 20) {
  const [sessions, total] = await Promise.all([
    prisma.workoutSession.findMany({
      where: { userId },
      include: WORKOUT_INCLUDE,
      orderBy: { startedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.workoutSession.count({ where: { userId } }),
  ]);

  return {
    data: sessions.map(toSummary),
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  };
}

// ─── Get single workout ───────────────────────────────────────────────────────

export async function getWorkout(id: string, userId: string) {
  const session = await prisma.workoutSession.findFirst({
    where: { id, userId },
    include: WORKOUT_INCLUDE,
  });
  if (!session) return null;
  return serializeSession(session);
}

// ─── Create workout ───────────────────────────────────────────────────────────

export async function createWorkout(userId: string, input: WorkoutInput) {
  const session = await prisma.workoutSession.create({
    data: {
      userId,
      name: input.name.trim(),
      notes: input.notes?.trim() ?? null,
      startedAt: new Date(input.startedAt),
      completedAt: new Date(),
      exercises: { create: buildExerciseCreate(input.exercises) },
    },
    include: WORKOUT_INCLUDE,
  });
  return serializeSession(session);
}

// ─── Update workout ───────────────────────────────────────────────────────────

export async function updateWorkout(
  id: string,
  userId: string,
  input: WorkoutInput,
) {
  const existing = await prisma.workoutSession.findFirst({
    where: { id, userId },
  });
  if (!existing) return null;

  // Delete existing exercise entries (sets cascade via DB)
  await prisma.workoutExercise.deleteMany({ where: { workoutSessionId: id } });

  const session = await prisma.workoutSession.update({
    where: { id },
    data: {
      name: input.name.trim(),
      notes: input.notes?.trim() ?? null,
      startedAt: new Date(input.startedAt),
      exercises: { create: buildExerciseCreate(input.exercises) },
    },
    include: WORKOUT_INCLUDE,
  });
  return serializeSession(session);
}

// ─── Delete workout ───────────────────────────────────────────────────────────

export async function deleteWorkout(id: string, userId: string) {
  const existing = await prisma.workoutSession.findFirst({
    where: { id, userId },
  });
  if (!existing) return false;
  await prisma.workoutSession.delete({ where: { id } });
  return true;
}

// ─── Dashboard stats ──────────────────────────────────────────────────────────

export async function getWorkoutStats(userId: string) {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const [total, thisWeek, last] = await Promise.all([
    prisma.workoutSession.count({ where: { userId } }),
    prisma.workoutSession.count({
      where: { userId, startedAt: { gte: weekStart } },
    }),
    prisma.workoutSession.findFirst({
      where: { userId },
      orderBy: { startedAt: "desc" },
      select: { startedAt: true },
    }),
  ]);

  return {
    totalWorkouts: total,
    workoutsThisWeek: thisWeek,
    lastWorkoutAt: last?.startedAt?.toISOString() ?? null,
  };
}
