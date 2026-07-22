/**
 * Shared test fixtures and factories.
 * All factories accept partial overrides so individual tests can customise
 * only the fields they care about.
 */

import type {
  ExercisePerformance,
  ExerciseProgression,
  ProgressStatus,
} from "@/types/intelligence";

// ─── Users ────────────────────────────────────────────────────────────────────

export function makeUser(overrides: Record<string, unknown> = {}) {
  return {
    id: "user-test-01",
    name: "Test User",
    email: "test@mentzer.test",
    password: "$2b$12$hashedpassword",
    role: "USER",
    plan: "FREE",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    notifyPR: true,
    notifyPlateau: true,
    notifyRecovery: true,
    notifyWeeklySummary: false,
    unitSystem: "METRIC",
    timezone: "UTC",
    image: null,
    emailVerified: null,
    chapaSubscriptionId: null,
    ...overrides,
  };
}

// ─── Exercises ────────────────────────────────────────────────────────────────

export function makeExercise(overrides: Record<string, unknown> = {}) {
  return {
    id: "ex-bench-01",
    name: "Barbell Bench Press",
    muscleGroup: "CHEST",
    category: "COMPOUND",
    equipment: "BARBELL",
    instructions: null,
    createdAt: new Date("2024-01-01"),
    ...overrides,
  };
}

// ─── Sets ─────────────────────────────────────────────────────────────────────

export function makeSet(overrides: Record<string, unknown> = {}) {
  return {
    id: "set-01",
    setNumber: 1,
    weight: 100,
    reps: 8,
    rir: 2,
    forcedReps: 0,
    negatives: false,
    tempo: null,
    notes: null,
    workoutExerciseId: "we-01",
    ...overrides,
  };
}

// ─── Workout sessions ─────────────────────────────────────────────────────────

export function makeWorkoutSession(overrides: Record<string, unknown> = {}) {
  return {
    id: "session-01",
    userId: "user-test-01",
    name: "Upper Body",
    notes: null,
    startedAt: new Date("2024-01-10T10:00:00Z"),
    completedAt: null,
    duration: null,
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-10"),
    ...overrides,
  };
}

export function makeWorkoutSessionWithExercises(
  startedAt: Date = new Date("2024-01-10T10:00:00Z"),
  sets: Array<{ weight: number; reps: number; rir?: number; forcedReps?: number; negatives?: boolean; tempo?: string | null }> = [
    { weight: 100, reps: 8, rir: 2 },
  ],
) {
  return {
    ...makeWorkoutSession({ startedAt }),
    exercises: [
      {
        id: "we-01",
        orderIndex: 0,
        notes: null,
        workoutSessionId: "session-01",
        exerciseId: "ex-bench-01",
        exercise: {
          category: "COMPOUND",
          muscleGroup: "CHEST",
          id: "ex-bench-01",
          name: "Barbell Bench Press",
        },
        sets: sets.map((s, i) => ({
          id: `set-0${i + 1}`,
          setNumber: i + 1,
          weight: s.weight,
          reps: s.reps,
          rir: s.rir ?? null,
          forcedReps: s.forcedReps ?? 0,
          negatives: s.negatives ?? false,
          tempo: s.tempo ?? null,
          notes: null,
          workoutExerciseId: "we-01",
        })),
      },
    ],
  };
}

// ─── Notifications ────────────────────────────────────────────────────────────

export function makeNotification(overrides: Record<string, unknown> = {}) {
  return {
    id: "notif-01",
    userId: "user-test-01",
    type: "PR_CELEBRATION",
    title: "🏆 New PR — Barbell Bench Press",
    message: "You hit 133.3 kg e1RM on Barbell Bench Press.",
    read: false,
    data: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

// ─── Progression engine helpers ───────────────────────────────────────────────

export function makeExercisePerformance(
  e1rm: number | null,
  vol: number,
  overrides: Partial<ExercisePerformance> = {},
): ExercisePerformance {
  return {
    exerciseId: "ex-bench-01",
    exerciseName: "Barbell Bench Press",
    muscleGroup: "CHEST",
    workoutId: "session-01",
    workoutDate: new Date("2024-01-10").toISOString(),
    sets: [],
    bestE1rm: e1rm,
    bestRirAdjustedE1rm: e1rm,
    volumeLoad: vol,
    isPR: false,
    ...overrides,
  };
}

export function makeExerciseProgression(
  name: string,
  allTimePR: number | null,
  status: ProgressStatus,
  overrides: Partial<ExerciseProgression> = {},
): ExerciseProgression {
  return {
    exerciseId: "ex-01",
    exerciseName: name,
    muscleGroup: "CHEST",
    status,
    currentBestE1rm: allTimePR,
    previousBestE1rm: null,
    e1rmChangePct: null,
    volumeChangeRatio: null,
    consecutivePlateaus: 0,
    history: [],
    recommendation: "",
    allTimePR,
    isCurrentWorkoutPR: false,
    ...overrides,
  };
}

// ─── Request helpers ──────────────────────────────────────────────────────────

export function makeRequest(
  url: string,
  options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Request {
  return new Request(`http://localhost${url}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
}

export const MOCK_SESSION = {
  user: {
    id: "user-test-01",
    email: "test@mentzer.test",
    name: "Test User",
    role: "USER",
    plan: "FREE",
  },
  expires: new Date(Date.now() + 3_600_000).toISOString(),
};
