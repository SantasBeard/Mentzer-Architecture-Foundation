/**
 * Analytics Service
 * ─────────────────
 * Aggregates training data for the analytics dashboard.
 * Builds on top of existing workout data — no existing service logic is modified.
 *
 * All date bucketing uses date-fns exclusively.
 */

import { prisma } from "@/lib/prisma";
import {
  startOfWeek,
  startOfMonth,
  subWeeks,
  subMonths,
  subDays,
  addDays,
  startOfDay,
  differenceInHours,
  differenceInDays,
  format,
  eachWeekOfInterval,
  eachMonthOfInterval,
} from "date-fns";
import type { RecoveryDataPoint } from "@/types/intelligence";
import type {
  ExerciseAnalytics,
  ExerciseDataPoint,
  ExerciseFrequencyPoint,
  ProgressStatus,
  VolumeDataPoint,
} from "@/types/intelligence";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function epleyE1rm(weight: number | null, reps: number | null): number | null {
  if (!weight || !reps || weight <= 0 || reps <= 0) return null;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

function rirAdjustedE1rm(
  weight: number | null,
  reps: number | null,
  rir: number | null,
): number | null {
  if (!weight || !reps || weight <= 0 || reps <= 0) return null;
  const effectiveReps = reps + Math.min(rir ?? 0, 5);
  return Math.round(weight * (1 + effectiveReps / 30) * 10) / 10;
}

// ─── Volume History ───────────────────────────────────────────────────────────

/**
 * Returns volume (kg·reps) and session count bucketed by week or month.
 * Empty periods are filled with zeros to produce a continuous chart line.
 */
export async function getVolumeHistory(
  userId: string,
  groupBy: "week" | "month",
  count: number = 12,
): Promise<VolumeDataPoint[]> {
  const now = new Date();
  const windowStart =
    groupBy === "week" ? subWeeks(now, count) : subMonths(now, count);

  const sessions = await prisma.workoutSession.findMany({
    where: { userId, startedAt: { gte: windowStart } },
    include: {
      exercises: {
        include: {
          sets: { select: { weight: true, reps: true } },
        },
      },
    },
    orderBy: { startedAt: "asc" },
  });

  // Build map: periodKey → { volume, sessions }
  const buckets = new Map<string, { volume: number; sessions: number; date: Date }>();

  for (const session of sessions) {
    const periodStart =
      groupBy === "week"
        ? startOfWeek(session.startedAt, { weekStartsOn: 1 })
        : startOfMonth(session.startedAt);

    const key = periodStart.toISOString();
    const allSets = session.exercises.flatMap((e) => e.sets);
    const vol = allSets.reduce(
      (sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0),
      0,
    );

    const existing = buckets.get(key) ?? { volume: 0, sessions: 0, date: periodStart };
    buckets.set(key, {
      volume: existing.volume + vol,
      sessions: existing.sessions + 1,
      date: periodStart,
    });
  }

  // Generate all period start dates in the window (fills gaps with 0)
  const periods =
    groupBy === "week"
      ? eachWeekOfInterval({ start: windowStart, end: now }, { weekStartsOn: 1 })
      : eachMonthOfInterval({ start: windowStart, end: now });

  return periods.map((periodStart) => {
    const key = periodStart.toISOString();
    const bucket = buckets.get(key);
    const label =
      groupBy === "week"
        ? `W${format(periodStart, "w")}`
        : format(periodStart, "MMM");
    return {
      label,
      date: periodStart.toISOString(),
      volume: bucket ? Math.round(bucket.volume) : 0,
      sessions: bucket?.sessions ?? 0,
    };
  });
}

// ─── Exercise Frequency ───────────────────────────────────────────────────────

/**
 * Returns the top exercises by session count for the given user.
 */
export async function getExerciseFrequency(
  userId: string,
  limit: number = 10,
): Promise<ExerciseFrequencyPoint[]> {
  // Count distinct workout_exercises grouped by exercise
  const rows = await prisma.workoutExercise.groupBy({
    by: ["exerciseId"],
    where: { workoutSession: { userId } },
    _count: { exerciseId: true },
    orderBy: { _count: { exerciseId: "desc" } },
    take: limit,
  });

  if (rows.length === 0) return [];

  const exerciseIds = rows.map((r) => r.exerciseId);
  const exercises = await prisma.exercise.findMany({
    where: { id: { in: exerciseIds } },
    select: { id: true, name: true, muscleGroup: true },
  });

  const exMap = new Map(exercises.map((e) => [e.id, e]));

  return rows
    .map((r) => {
      const ex = exMap.get(r.exerciseId);
      if (!ex) return null;
      const nameParts = ex.name.split(" ");
      // Short label: last word of name (e.g. "Press", "Curl", "Squat")
      const shortLabel =
        nameParts.length >= 3
          ? nameParts.slice(-2).join(" ")
          : ex.name;
      return {
        exerciseId: ex.id,
        exerciseName: ex.name,
        muscleGroup: ex.muscleGroup as string,
        label: shortLabel,
        sessions: r._count.exerciseId,
      };
    })
    .filter((x): x is ExerciseFrequencyPoint => x !== null);
}

// ─── Exercise Analytics (full detail for one exercise) ───────────────────────

/**
 * Returns the complete analytics history for a specific exercise for a user.
 * Chronologically ordered, one data point per logged session.
 */
export async function getExerciseAnalytics(
  userId: string,
  exerciseId: string,
): Promise<ExerciseAnalytics | null> {
  const exercise = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    select: {
      id: true,
      name: true,
      muscleGroup: true,
      category: true,
      equipment: true,
      instructions: true,
    },
  });
  if (!exercise) return null;

  const sessions = await prisma.workoutSession.findMany({
    where: {
      userId,
      exercises: { some: { exerciseId } },
    },
    include: {
      exercises: {
        where: { exerciseId },
        include: {
          sets: {
            select: {
              setNumber: true,
              weight: true,
              reps: true,
              rir: true,
            },
            orderBy: { setNumber: "asc" },
          },
        },
      },
    },
    orderBy: { startedAt: "asc" },
  });

  let runningMaxE1rm = 0;
  const history: ExerciseDataPoint[] = [];
  const prHistory: ExerciseAnalytics["prHistory"] = [];

  for (const session of sessions) {
    const we = session.exercises[0];
    if (!we) continue;

    const validSets = we.sets.filter(
      (s) => s.weight && s.weight > 0 && s.reps && s.reps > 0,
    );

    let bestE1rmVal: number | null = null;
    let bestRirAdj: number | null = null;
    let bestWeight: number | null = null;
    let bestReps: number | null = null;

    for (const s of validSets) {
      const e = epleyE1rm(s.weight, s.reps);
      const r = rirAdjustedE1rm(s.weight, s.reps, s.rir);
      if (e !== null && (bestE1rmVal === null || e > bestE1rmVal)) {
        bestE1rmVal = e;
        bestWeight = s.weight;
        bestReps = s.reps;
      }
      if (r !== null && (bestRirAdj === null || r > bestRirAdj)) {
        bestRirAdj = r;
      }
    }

    const volumeLoad = we.sets.reduce(
      (sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0),
      0,
    );

    const isPR = bestRirAdj !== null && bestRirAdj > runningMaxE1rm;
    if (isPR) {
      runningMaxE1rm = bestRirAdj!;
      prHistory.push({
        date: session.startedAt.toISOString(),
        label: format(session.startedAt, "MMM d, yyyy"),
        e1rm: bestRirAdj!,
        weight: bestWeight ?? 0,
        reps: bestReps ?? 0,
      });
    }

    history.push({
      label: format(session.startedAt, "MMM d"),
      date: session.startedAt.toISOString(),
      workoutId: session.id,
      e1rm: bestE1rmVal,
      rirAdjustedE1rm: bestRirAdj,
      volumeLoad: Math.round(volumeLoad),
      bestWeight,
      bestReps,
      setCount: we.sets.length,
      isPR,
    });
  }

  // Derive status + recommendation from last two sessions
  let status: ProgressStatus = "INSUFFICIENT_DATA";
  let recommendation =
    "Log another session with this exercise to unlock trend analysis.";
  let consecutivePlateaus = 0;

  if (history.length >= 2) {
    const cur = history[history.length - 1];
    const prev = history[history.length - 2];
    const e1rmChangePct =
      cur.rirAdjustedE1rm && prev.rirAdjustedE1rm
        ? ((cur.rirAdjustedE1rm - prev.rirAdjustedE1rm) / prev.rirAdjustedE1rm) * 100
        : null;
    const volChangePct =
      prev.volumeLoad > 0
        ? ((cur.volumeLoad - prev.volumeLoad) / prev.volumeLoad) * 100
        : null;

    if (e1rmChangePct !== null) {
      if (e1rmChangePct >= 2.5 || (volChangePct ?? 0) >= 5) status = "IMPROVED";
      else if (e1rmChangePct <= -2.5 || (volChangePct ?? 0) <= -10) status = "REGRESSED";
      else status = "PLATEAU";
    }

    // Count consecutive non-improved
    for (let i = history.length - 1; i >= 1; i--) {
      const c = history[i];
      const p = history[i - 1];
      const chg =
        c.rirAdjustedE1rm && p.rirAdjustedE1rm
          ? ((c.rirAdjustedE1rm - p.rirAdjustedE1rm) / p.rirAdjustedE1rm) * 100
          : null;
      if (chg !== null && chg >= 2.5) break;
      consecutivePlateaus++;
    }

    const isCurrentPR = cur.isPR;
    if (isCurrentPR) {
      recommendation =
        "Personal record! Allow full recovery before the next session.";
    } else if (status === "IMPROVED") {
      recommendation =
        "Progress on track. Consider adding 2.5 kg next session to maintain the overload stimulus.";
    } else if (status === "PLATEAU") {
      recommendation =
        consecutivePlateaus > 4
          ? `Extended plateau (${consecutivePlateaus} sessions). Consider a 1-week deload, then reload with fresh stimulus.`
          : consecutivePlateaus > 2
            ? `${consecutivePlateaus} sessions stable. Try adding 2.5 kg or shifting to a different rep range.`
            : "Performance stable. Stay consistent — a single plateau is normal.";
    } else if (status === "REGRESSED") {
      recommendation =
        "Performance dipped. Add an extra rest day and retry the previous weight next session.";
    }
  }

  const totalVolume = history.reduce((sum, h) => sum + h.volumeLoad, 0);
  const allTimePR = runningMaxE1rm > 0 ? runningMaxE1rm : null;

  return {
    exercise: {
      id: exercise.id,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup as string,
      category: exercise.category as string,
      equipment: exercise.equipment as string,
      instructions: exercise.instructions,
    },
    history,
    prHistory,
    allTimePR,
    totalSessions: history.length,
    totalSets: history.reduce((sum, h) => sum + h.setCount, 0),
    totalVolume: Math.round(totalVolume),
    avgVolumePerSession:
      history.length > 0 ? Math.round(totalVolume / history.length) : 0,
    status,
    recommendation,
    consecutivePlateaus,
  };
}

// ─── Logged exercises list ────────────────────────────────────────────────────

/**
 * Returns all exercises the user has ever logged, with basic stats.
 */
export async function getLoggedExercises(userId: string) {
  const rows = await prisma.workoutExercise.groupBy({
    by: ["exerciseId"],
    where: { workoutSession: { userId } },
    _count: { exerciseId: true },
  });

  if (rows.length === 0) return [];

  const exerciseIds = rows.map((r) => r.exerciseId);

  // Get latest session per exercise
  const latestSessions = await Promise.all(
    exerciseIds.map(async (eid) => {
      const we = await prisma.workoutExercise.findFirst({
        where: { exerciseId: eid, workoutSession: { userId } },
        orderBy: { workoutSession: { startedAt: "desc" } },
        include: {
          workoutSession: { select: { startedAt: true } },
          exercise: { select: { id: true, name: true, muscleGroup: true, category: true } },
          sets: { select: { weight: true, reps: true, rir: true } },
        },
      });
      return we;
    }),
  );

  return latestSessions
    .filter((w): w is NonNullable<typeof w> => w !== null)
    .map((w) => {
      const validSets = w.sets.filter((s) => s.weight && s.reps);
      let bestE1rm: number | null = null;
      for (const s of validSets) {
        const e = rirAdjustedE1rm(s.weight, s.reps, s.rir);
        if (e !== null && (bestE1rm === null || e > bestE1rm)) bestE1rm = e;
      }
      const sessionCount = rows.find((r) => r.exerciseId === w.exerciseId)?._count.exerciseId ?? 0;
      return {
        exerciseId: w.exerciseId,
        name: w.exercise.name,
        muscleGroup: w.exercise.muscleGroup as string,
        category: w.exercise.category as string,
        lastSessionDate: w.workoutSession.startedAt.toISOString(),
        lastSessionLabel: format(w.workoutSession.startedAt, "MMM d, yyyy"),
        sessionCount,
        bestE1rm,
      };
    })
    .sort((a, b) => b.sessionCount - a.sessionCount);
}

// ─── Recovery History (daily scores, last N days) ─────────────────────────────

/**
 * Simulates recovery + readiness scores at end-of-day for each of the last
 * `days` days, using the same exponential decay model as the Recovery Engine.
 * All workout data is fetched once; the decay function is evaluated in memory
 * for each checkpoint day, making this O(days × sessions × exercises × sets).
 */

const RH_MUSCLE_WEIGHTS: Record<string, number> = {
  LEGS: 3, BACK: 3, CHEST: 2, SHOULDERS: 2, GLUTES: 1.5,
  BICEPS: 1, TRICEPS: 1, CALVES: 0.5, FOREARMS: 0.5, CORE: 0.5,
};
const RH_HALF_LIFE_COMPOUND = 60;
const RH_HALF_LIFE_ISOLATION = 48;
const RH_REFERENCE_LOAD = 350;

function rhSetLoad(
  weight: number | null, reps: number | null, rir: number | null,
  forcedReps: number | null, negatives: boolean, tempo: string | null,
  isCompound: boolean,
): number {
  const raw = (weight ?? 0) * (reps ?? 0);
  if (raw === 0) return 0;
  const rirMult = 1 + Math.max(0, 5 - Math.min(rir ?? 5, 5)) * 0.2;
  const eccSecs = tempo ? parseInt(tempo[0], 10) || 2 : 2;
  const tempoMult = 1 + Math.max(0, eccSecs - 2) * 0.05;
  const forcedMult = 1 + (forcedReps ?? 0) * 0.1;
  const negMult = negatives ? 1.2 : 1;
  const catMult = isCompound ? 1.15 : 1;
  return raw * rirMult * tempoMult * forcedMult * negMult * catMult;
}

interface RhWorkout {
  startedAt: Date;
  muscles: Array<{ muscleGroup: string; isCompound: boolean; load: number }>;
}

function rhRecoveryAt(workouts: RhWorkout[], atTime: Date): number {
  const muscleLoads = new Map<string, number>();
  for (const w of workouts) {
    const hoursAgo = differenceInHours(atTime, w.startedAt);
    if (hoursAgo < 0) continue;
    for (const m of w.muscles) {
      const hl = m.isCompound ? RH_HALF_LIFE_COMPOUND : RH_HALF_LIFE_ISOLATION;
      const decayed = m.load * Math.exp((-Math.LN2 / hl) * hoursAgo);
      muscleLoads.set(m.muscleGroup, (muscleLoads.get(m.muscleGroup) ?? 0) + decayed);
    }
  }
  let wSum = 0, wTot = 0;
  for (const [muscle, load] of muscleLoads) {
    const fatigue = 100 * (1 - Math.exp(-load / RH_REFERENCE_LOAD));
    const w = RH_MUSCLE_WEIGHTS[muscle] ?? 1;
    wSum += fatigue * w;
    wTot += w;
  }
  return wTot === 0 ? 100 : Math.max(0, Math.min(100, 100 - wSum / wTot));
}

function rhReadiness(recovery: number, lastWorkout: Date | null, atTime: Date): number {
  if (!lastWorkout) return Math.min(100, recovery);
  const d = differenceInDays(atTime, lastWorkout);
  const rest = d <= 3 ? d / 3 : d <= 7 ? 1 : Math.max(0, 1 - (d - 7) * 0.1);
  return Math.max(0, Math.min(100, recovery * 0.6 + rest * 40));
}

export async function getRecoveryHistory(
  userId: string,
  days: number = 30,
): Promise<import("@/types/intelligence").RecoveryDataPoint[]> {
  const now = new Date();
  const windowStart = subDays(now, days + 14);

  const sessions = await prisma.workoutSession.findMany({
    where: { userId, startedAt: { gte: windowStart } },
    include: {
      exercises: {
        include: {
          exercise: { select: { category: true, muscleGroup: true } },
          sets: {
            select: {
              weight: true, reps: true, rir: true,
              forcedReps: true, negatives: true, tempo: true,
            },
          },
        },
      },
    },
    orderBy: { startedAt: "desc" },
  });

  const workouts: RhWorkout[] = sessions.map((s) => ({
    startedAt: s.startedAt,
    muscles: s.exercises.map((we) => {
      const isCompound = we.exercise.category === "COMPOUND";
      const load = we.sets.reduce(
        (sum, set) =>
          sum + rhSetLoad(set.weight, set.reps, set.rir, set.forcedReps, set.negatives, set.tempo, isCompound),
        0,
      );
      return { muscleGroup: we.exercise.muscleGroup as string, isCompound, load };
    }),
  }));

  const result: import("@/types/intelligence").RecoveryDataPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const targetDay = startOfDay(subDays(now, i));
    const relevantWorkouts = workouts.filter((w) => w.startedAt <= targetDay);
    const lastW = relevantWorkouts.length > 0 ? relevantWorkouts[0].startedAt : null;
    const recovery = Math.round(rhRecoveryAt(relevantWorkouts, targetDay));
    const readiness = Math.round(rhReadiness(recovery, lastW, targetDay));
    result.push({
      date: targetDay.toISOString(),
      label: format(targetDay, "MMM d"),
      recoveryScore: recovery,
      readinessScore: readiness,
      fatigueScore: 100 - recovery,
    });
  }
  return result;
}
