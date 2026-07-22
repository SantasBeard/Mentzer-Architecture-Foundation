/**
 * Recovery Engine
 * ───────────────
 * Computes muscle-group fatigue, overall recovery score, readiness score,
 * and the recommended next workout date — all from the user's workout history.
 *
 * All date arithmetic uses date-fns. No hardcoded millisecond constants.
 *
 * Algorithm overview
 * ──────────────────
 * 1. For every set in the last 14 days, compute an intensity-adjusted load:
 *
 *      intensityLoad = rawLoad × rirMult × tempoMult × forcedMult × negativesMult × categoryMult
 *
 *    where rawLoad = weight × reps.
 *
 * 2. Sum intensityLoad per muscle group per workout session.
 *
 * 3. Apply exponential time-decay to each session's muscle load:
 *
 *      decayedLoad = muscleLoad × exp(−λ × hoursSince)
 *      λ = ln(2) / halfLife
 *
 *    Half-life is 60 h for compound exercises (greater systemic stress),
 *    48 h for isolation exercises (more localised, faster recovery).
 *
 * 4. Aggregate decayed loads across sessions → current fatigue per muscle.
 *
 * 5. Normalise with a logistic transform (asymptotically bounded at 100):
 *
 *      fatiguePct = 100 × (1 − exp(−currentFatigue / REFERENCE_LOAD))
 *
 *    REFERENCE_LOAD = 350 kg·reps (a moderately hard, intensity-adjusted session).
 *
 * 6. Weight each muscle group by its systemic contribution:
 *    LEGS/BACK → 3, CHEST/SHOULDERS/GLUTES → 2, BI/TRI → 1, CALVES/FOREARMS/CORE → 0.5
 *
 *      weightedFatigue = Σ(fatigue[m] × weight[m]) / Σ(weight[m] for trained muscles)
 *      recoveryScore   = 100 − weightedFatigue
 *
 * 7. Readiness score blends recovery with rest-day pattern:
 *
 *      restReadiness = clamp(daysSinceLast / 3, 0, 1)   for days 0–3
 *                    = 1.0                               for days 3–7
 *                    = max(0, 1 − (days − 7) × 0.10)    for days > 7
 *
 *      readinessScore = clamp(recoveryScore × 0.60 + restReadiness × 40, 0, 100)
 *
 * 8. Next recommended date: earliest future moment when readinessScore ≥ 70,
 *    sampled in 2-hour steps up to 7 days ahead.
 */

import { prisma } from "@/lib/prisma";
import {
  subDays,
  differenceInHours,
  differenceInDays,
  addHours,
  startOfDay,
} from "date-fns";
import type { MuscleGroupFatigue, RecoveryReport } from "@/types/intelligence";

// ─── Constants ────────────────────────────────────────────────────────────────

/** Intensity-adjusted load that represents one "hard session" (logistic midpoint). */
const REFERENCE_LOAD = 350;

/** Minimum readiness score (0–100) before we recommend the next session. */
const READINESS_THRESHOLD = 70;

/** How far ahead to search for the recommended workout date (hours). */
const SEARCH_HORIZON_HOURS = 7 * 24;

/** Step size for the readiness simulation. */
const SIMULATION_STEP_HOURS = 2;

/** Systemic stress weight per muscle group. Reflects the size of the muscle and
 *  its contribution to overall fatigue (larger muscles → more systemic stress). */
const MUSCLE_WEIGHTS: Record<string, number> = {
  LEGS: 3.0,
  BACK: 3.0,
  CHEST: 2.0,
  SHOULDERS: 2.0,
  GLUTES: 1.5,
  BICEPS: 1.0,
  TRICEPS: 1.0,
  CALVES: 0.5,
  FOREARMS: 0.5,
  CORE: 0.5,
};

/** Half-lives by exercise category (hours). */
const HALF_LIFE: Record<"COMPOUND" | "ISOLATION", number> = {
  COMPOUND: 60,
  ISOLATION: 48,
};

// ─── Per-set intensity calculation ───────────────────────────────────────────

interface RawSet {
  weight: number | null;
  reps: number | null;
  rir: number | null;
  forcedReps: number | null;
  negatives: boolean;
  tempo: string | null;
}

/**
 * Computes the intensity-adjusted stimulus load for a single set.
 *
 * Components:
 *   rirMult        1 + max(0, 5 − clamp(rir,0,5)) × 0.2   [range 1.0–2.0]
 *   tempoMult      1 + max(0, eccentricSecs − 2) × 0.05   [range 1.0–1.25 for 4s ecc]
 *   forcedMult     1 + forcedReps × 0.10                   [range 1.0+]
 *   negativesMult  1.20 if negatives else 1.0
 *   categoryMult   1.15 if compound else 1.0
 */
export function computeIntensityLoad(
  set: RawSet,
  isCompound: boolean,
): number {
  const rawLoad = (set.weight ?? 0) * (set.reps ?? 0);
  if (rawLoad === 0) return 0;

  // RIR multiplier: training to failure (RIR 0) doubles effective stimulus
  const clampedRir = Math.min(set.rir ?? 5, 5);
  const rirMult = 1 + Math.max(0, 5 - clampedRir) * 0.2;

  // Tempo multiplier: eccentric seconds beyond 2 add 5% each
  const eccentricSecs = set.tempo ? parseInt(set.tempo[0], 10) || 2 : 2;
  const tempoMult = 1 + Math.max(0, eccentricSecs - 2) * 0.05;

  // Forced reps: each adds 10% extra stimulus (post-failure CNS recruitment)
  const forcedMult = 1 + (set.forcedReps ?? 0) * 0.1;

  // Negatives: slow eccentric-only reps cause disproportionate mechanical damage
  const negativesMult = set.negatives ? 1.2 : 1.0;

  // Compound exercises recruit more motor units and cause greater systemic stress
  const categoryMult = isCompound ? 1.15 : 1.0;

  return rawLoad * rirMult * tempoMult * forcedMult * negativesMult * categoryMult;
}

// ─── Exponential decay ────────────────────────────────────────────────────────

/**
 * Returns the fraction of the original stimulus still present at `hoursSince` hours
 * after a workout, based on the exponential decay model.
 *
 *   retention = exp(−ln(2) / halfLife × hoursSince)
 *
 * At t = halfLife → retention = 0.5 (half the fatigue remains)
 * At t = 0        → retention = 1.0 (full fatigue present)
 */
export function decayFraction(hoursSince: number, halfLifeHours: number): number {
  return Math.exp((-Math.LN2 / halfLifeHours) * hoursSince);
}

// ─── Logistic normalisation ───────────────────────────────────────────────────

/**
 * Maps a raw fatigue load [0, ∞) to a 0–100 percentage using a 1−exp transform.
 *
 *   fatiguePct = 100 × (1 − exp(−load / REFERENCE_LOAD))
 *
 * At load = 0              → 0%   (no fatigue)
 * At load = REFERENCE_LOAD → 63%  (one hard session = well-fatigued)
 * At load = 2×REFERENCE    → 87%  (two hard sessions = very fatigued)
 * Asymptotically → 100%    (never reaches full saturation)
 */
export function normaliseLoad(load: number): number {
  return 100 * (1 - Math.exp(-load / REFERENCE_LOAD));
}

// ─── Core computation ─────────────────────────────────────────────────────────

interface WorkoutFatigueInput {
  startedAt: Date;
  exercises: Array<{
    category: "COMPOUND" | "ISOLATION";
    muscleGroup: string;
    sets: RawSet[];
  }>;
}

/**
 * Given a snapshot of recent workouts and a reference time (`atTime`),
 * computes the normalised fatigue (0–100) for each muscle group.
 */
function computeMuscleGroupFatigue(
  workouts: WorkoutFatigueInput[],
  atTime: Date,
): Map<string, number> {
  // Raw (undecayed) intensity load per muscle group per workout
  const rawLoadByMuscle = new Map<string, number>();

  for (const workout of workouts) {
    const hoursSince = differenceInHours(atTime, workout.startedAt);
    if (hoursSince < 0) continue; // future workout — skip

    // Aggregate intensity load per muscle for this workout
    const sessionLoad = new Map<string, number>();
    for (const ex of workout.exercises) {
      const isCompound = ex.category === "COMPOUND";
      const halfLife = HALF_LIFE[ex.category];
      const decay = decayFraction(hoursSince, halfLife);
      const muscleLoad = ex.sets.reduce(
        (sum, s) => sum + computeIntensityLoad(s, isCompound),
        0,
      );
      const decayed = muscleLoad * decay;
      sessionLoad.set(ex.muscleGroup, (sessionLoad.get(ex.muscleGroup) ?? 0) + decayed);
    }

    // Accumulate into overall map
    for (const [muscle, load] of sessionLoad) {
      rawLoadByMuscle.set(muscle, (rawLoadByMuscle.get(muscle) ?? 0) + load);
    }
  }

  // Normalise each muscle to 0–100
  const result = new Map<string, number>();
  for (const [muscle, load] of rawLoadByMuscle) {
    result.set(muscle, normaliseLoad(load));
  }
  return result;
}

/**
 * Computes the weighted average fatigue across all trained muscles,
 * then derives recoveryScore = 100 − weightedFatigue.
 */
export function computeRecoveryScore(muscleGroupFatigue: Map<string, number>): number {
  let weightedSum = 0;
  let totalWeight = 0;
  for (const [muscle, fatigue] of muscleGroupFatigue) {
    const w = MUSCLE_WEIGHTS[muscle] ?? 1.0;
    weightedSum += fatigue * w;
    totalWeight += w;
  }
  if (totalWeight === 0) return 100; // no muscles fatigued → fully recovered
  const weightedFatigue = weightedSum / totalWeight;
  return Math.max(0, Math.min(100, 100 - weightedFatigue));
}

/**
 * Readiness blends recovery score with rest-day pattern.
 *
 *   restReadiness (0→1):
 *     days 0–3  → ramps linearly from 0 to 1
 *     days 3–7  → stays at 1 (optimal rest window)
 *     days 7+   → decays by 10% per extra day (detraining signal)
 *
 *   readiness = clamp(recoveryScore × 0.60 + restReadiness × 40, 0, 100)
 */
export function computeReadinessScore(
  recoveryScore: number,
  lastWorkoutDate: Date | null,
  atTime: Date,
): number {
  if (!lastWorkoutDate) return Math.min(100, recoveryScore); // no history → just recovery

  const daysSinceLast = differenceInDays(atTime, lastWorkoutDate);

  let restReadiness: number;
  if (daysSinceLast <= 3) {
    restReadiness = daysSinceLast / 3;
  } else if (daysSinceLast <= 7) {
    restReadiness = 1.0;
  } else {
    restReadiness = Math.max(0, 1.0 - (daysSinceLast - 7) * 0.1);
  }

  return Math.max(0, Math.min(100, recoveryScore * 0.6 + restReadiness * 40));
}

// ─── Next recommended date search ────────────────────────────────────────────

/**
 * Finds the earliest future time at which readinessScore ≥ READINESS_THRESHOLD
 * by sampling every SIMULATION_STEP_HOURS hours up to SEARCH_HORIZON_HOURS.
 *
 * All date arithmetic via date-fns — no raw ms arithmetic.
 */
function findNextRecommendedDate(
  workouts: WorkoutFatigueInput[],
  lastWorkoutDate: Date | null,
  now: Date,
): Date {
  const steps = Math.ceil(SEARCH_HORIZON_HOURS / SIMULATION_STEP_HOURS);

  for (let i = 0; i <= steps; i++) {
    const candidate = addHours(now, i * SIMULATION_STEP_HOURS);
    const fatigue = computeMuscleGroupFatigue(workouts, candidate);
    const recovery = computeRecoveryScore(fatigue);
    const readiness = computeReadinessScore(recovery, lastWorkoutDate, candidate);
    if (readiness >= READINESS_THRESHOLD) {
      // Round to start of that day if candidate is more than 24 hours away,
      // otherwise return exact hour to keep the recommendation specific.
      return candidate;
    }
  }

  // Fallback: 3 days from now (sensible Heavy Duty default)
  return addHours(now, 72);
}

// ─── Muscle half-life lookup ──────────────────────────────────────────────────

/** Returns the dominant half-life for a muscle group based on the exercises
 *  that trained it (compound exercises dominate). */
function getHalfLifeForMuscle(
  workouts: WorkoutFatigueInput[],
  muscle: string,
): number {
  const hasCompound = workouts.some((w) =>
    w.exercises.some(
      (e) => e.muscleGroup === muscle && e.category === "COMPOUND",
    ),
  );
  return hasCompound ? HALF_LIFE.COMPOUND : HALF_LIFE.ISOLATION;
}

// ─── Estimated recovery date per muscle ──────────────────────────────────────

/** Finds when a specific muscle group drops below 20% fatigue (≥80% recovered). */
function estimateMuscleRecoveredAt(
  workouts: WorkoutFatigueInput[],
  muscle: string,
  now: Date,
): Date {
  const RECOVERY_TARGET = 20; // fatigue below 20% = essentially recovered
  for (let i = 0; i <= SEARCH_HORIZON_HOURS; i += SIMULATION_STEP_HOURS) {
    const t = addHours(now, i);
    const fatigue = computeMuscleGroupFatigue(workouts, t);
    const mf = fatigue.get(muscle) ?? 0;
    if (mf < RECOVERY_TARGET) return t;
  }
  return addHours(now, SEARCH_HORIZON_HOURS);
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function getRecoveryReport(userId: string): Promise<RecoveryReport> {
  const now = new Date();
  const windowStart = subDays(now, 14);

  const sessions = await prisma.workoutSession.findMany({
    where: { userId, startedAt: { gte: windowStart } },
    include: {
      exercises: {
        include: {
          exercise: { select: { category: true, muscleGroup: true } },
          sets: {
            select: {
              weight: true,
              reps: true,
              rir: true,
              forcedReps: true,
              negatives: true,
              tempo: true,
            },
          },
        },
      },
    },
    orderBy: { startedAt: "desc" },
  });

  const workouts: WorkoutFatigueInput[] = sessions.map((s) => ({
    startedAt: s.startedAt,
    exercises: s.exercises.map((e) => ({
      category: e.exercise.category as "COMPOUND" | "ISOLATION",
      muscleGroup: e.exercise.muscleGroup as string,
      sets: e.sets,
    })),
  }));

  const lastWorkoutDate = sessions.length > 0 ? sessions[0].startedAt : null;

  // Compute current state
  const muscleGroupFatigueMap = computeMuscleGroupFatigue(workouts, now);
  const recoveryScore = Math.round(computeRecoveryScore(muscleGroupFatigueMap));
  const readinessScore = Math.round(
    computeReadinessScore(recoveryScore, lastWorkoutDate, now),
  );
  const nextRecommendedDate = findNextRecommendedDate(workouts, lastWorkoutDate, now);
  const nextRecommendedDaysFromNow = differenceInDays(
    startOfDay(nextRecommendedDate),
    startOfDay(now),
  );

  // Build per-muscle breakdown
  const muscleGroupFatigue: MuscleGroupFatigue[] = Array.from(
    muscleGroupFatigueMap.entries(),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([muscle, fatigue]) => ({
      muscleGroup: muscle,
      fatigueScore: Math.round(fatigue),
      recoveryPct: Math.round(100 - fatigue),
      halfLifeHours: getHalfLifeForMuscle(workouts, muscle),
      estimatedRecoveredAt: estimateMuscleRecoveredAt(workouts, muscle, now).toISOString(),
    }));

  return {
    recoveryScore,
    fatigueScore: Math.round(100 - recoveryScore),
    readinessScore,
    nextRecommendedDate: nextRecommendedDate.toISOString(),
    nextRecommendedDaysFromNow,
    muscleGroupFatigue,
    workoutsAnalyzed: sessions.length,
    generatedAt: now.toISOString(),
  };
}
