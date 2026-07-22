/**
 * Progression Engine
 * ──────────────────
 * Analyses a user's exercise history to detect personal records, classify
 * session-over-session progress, compute strength scores, and generate
 * targeted recommendations.
 *
 * Algorithm overview
 * ──────────────────
 *
 * 1. For each set, compute two strength estimates:
 *
 *    e1RM (Epley formula):
 *      e1rm = weight × (1 + reps / 30)
 *
 *    RIR-adjusted e1RM (truer estimate when not training to failure):
 *      effectiveReps = reps + clamp(rir ?? 0, 0, 5)
 *      rirAdjustedE1rm = weight × (1 + effectiveReps / 30)
 *
 * 2. Best set per session = argmax(rirAdjustedE1rm) across all sets.
 *
 * 3. Progress status (current session vs. previous session for same exercise):
 *
 *    Let Δe1RM = (current − previous) / previous × 100
 *    Let ΔVol  = currentVolume / previousVolume − 1
 *
 *    IMPROVED  : Δe1RM ≥ +2.5%  OR  ΔVol ≥ +5%
 *    REGRESSED : Δe1RM ≤ −2.5%  OR  ΔVol ≤ −10%
 *    PLATEAU   : otherwise
 *
 * 4. PR detection:
 *    isPR = currentBestRirAdjustedE1rm > max(rirAdjustedE1rm over all prior sessions)
 *
 * 5. Consecutive plateau count:
 *    Walk backwards through history counting sessions where status ≠ IMPROVED.
 *
 * 6. Strength score (0–100):
 *    For exercises matching known benchmark names, normalise best e1RM:
 *      score_i = min(1.0, bestE1rm_i / benchmark_i)
 *    strengthScore = average(score_i) × 100
 *    Falls back to a volume-progression score if no benchmarks matched.
 *
 * 7. Recommendations are deterministic: based on (status, consecutivePlateaus, trend).
 */

import { prisma } from "@/lib/prisma";
import type {
  ExercisePerformance,
  ExerciseProgression,
  ProgressionReport,
  ProgressStatus,
  RecentPR,
  SetPerformance,
} from "@/types/intelligence";

// ─── Benchmark e1RMs (kg) ─────────────────────────────────────────────────────
// Reference intermediate-level e1RMs used to normalise the strength score.
// The score does not assume bodyweight; it measures absolute lifting capacity.
const EXERCISE_BENCHMARKS: Record<string, number> = {
  "Barbell Bench Press": 100,
  "Incline Barbell Bench Press": 90,
  "Barbell Back Squat": 130,
  "Conventional Deadlift": 160,
  "Barbell Overhead Press": 70,
  "Barbell Row": 100,
  "Weighted Dips": 80,
  "Leg Press": 200,
  "Close-Grip Bench Press": 80,
};

// ─── E1RM formulas ────────────────────────────────────────────────────────────

/** Epley 1-rep max estimate: weight × (1 + reps/30). Returns null for invalid input. */
export function epleyE1rm(weight: number | null, reps: number | null): number | null {
  if (!weight || !reps || reps <= 0 || weight <= 0) return null;
  if (reps === 1) return weight; // already a true 1RM
  return weight * (1 + reps / 30);
}

/**
 * RIR-adjusted Epley e1RM.
 * Adds reps-in-reserve to the actual rep count before applying Epley,
 * yielding a truer strength estimate when not training to absolute failure.
 */
export function rirAdjustedE1rm(
  weight: number | null,
  reps: number | null,
  rir: number | null,
): number | null {
  if (!weight || !reps || reps <= 0 || weight <= 0) return null;
  const effectiveReps = reps + Math.min(rir ?? 0, 5);
  return weight * (1 + effectiveReps / 30);
}

// ─── Volume load ──────────────────────────────────────────────────────────────

export function computeVolumeLoad(
  sets: Array<{ weight: number | null; reps: number | null }>,
): number {
  return sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0);
}

// ─── Progress classification ──────────────────────────────────────────────────

export function classifyStatus(
  currentE1rm: number | null,
  previousE1rm: number | null,
  currentVol: number,
  previousVol: number,
): ProgressStatus {
  if (!currentE1rm || !previousE1rm) return "INSUFFICIENT_DATA";

  const e1rmChangePct = ((currentE1rm - previousE1rm) / previousE1rm) * 100;
  const volChangePct =
    previousVol > 0
      ? ((currentVol - previousVol) / previousVol) * 100
      : 0;

  if (e1rmChangePct >= 2.5 || volChangePct >= 5) return "IMPROVED";
  if (e1rmChangePct <= -2.5 || volChangePct <= -10) return "REGRESSED";
  return "PLATEAU";
}

// ─── Recommendation generator ─────────────────────────────────────────────────

export function generateRecommendation(
  status: ProgressStatus,
  consecutivePlateaus: number,
  isCurrentPR: boolean,
): string {
  if (isCurrentPR) {
    return "Personal record! Keep the same approach and allow full recovery before the next session.";
  }

  switch (status) {
    case "IMPROVED":
      return "Progress on track. Consider adding 2.5 kg next session to maintain the overload stimulus.";

    case "PLATEAU":
      if (consecutivePlateaus <= 2) {
        return "Performance stable. Stay consistent — a single plateau is normal.";
      }
      if (consecutivePlateaus <= 4) {
        return `${consecutivePlateaus} sessions at the same level. Try adding 2.5 kg or shifting rep range (e.g. 6→8 reps) to break the plateau.`;
      }
      return `Extended plateau (${consecutivePlateaus} sessions). Consider a 1-week deload at 50% volume, then reload with fresh stimulus.`;

    case "REGRESSED":
      return "Performance dipped. This is usually a fatigue or recovery issue. Add an extra rest day and attempt the previous weight next session.";

    case "INSUFFICIENT_DATA":
      return "Log another session with this exercise to unlock trend analysis.";
  }
}

// ─── Consecutive plateau count ───────────────────────────────────────────────

/**
 * Counts consecutive sessions from the latest backwards where status ≠ IMPROVED.
 * Resets to 0 if the current session improved.
 */
export function countConsecutivePlateaus(
  history: ExercisePerformance[],
): number {
  if (history.length < 2) return 0;
  let count = 0;
  for (let i = history.length - 1; i >= 1; i--) {
    const cur = history[i];
    const prev = history[i - 1];
    const status = classifyStatus(
      cur.bestRirAdjustedE1rm,
      prev.bestRirAdjustedE1rm,
      cur.volumeLoad,
      prev.volumeLoad,
    );
    if (status !== "IMPROVED") {
      count++;
    } else {
      break;
    }
  }
  return count;
}

// ─── Strength score ───────────────────────────────────────────────────────────

export function computeStrengthScore(
  exerciseProgressions: ExerciseProgression[],
): number {
  const scores: number[] = [];

  for (const prog of exerciseProgressions) {
    const benchmark = EXERCISE_BENCHMARKS[prog.exerciseName];
    if (benchmark && prog.allTimePR) {
      scores.push(Math.min(1.0, prog.allTimePR / benchmark));
    }
  }

  if (scores.length > 0) {
    return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100);
  }

  // Fallback: proportion of exercises that are IMPROVED vs total with data
  const withData = exerciseProgressions.filter((p) => p.status !== "INSUFFICIENT_DATA");
  if (withData.length === 0) return 0;
  const improved = withData.filter((p) => p.status === "IMPROVED").length;
  return Math.round((improved / withData.length) * 60); // max 60 on fallback
}

// ─── Main export ──────────────────────────────────────────────────────────────

export async function getProgressionReport(userId: string): Promise<ProgressionReport> {
  const now = new Date();

  // Fetch all workouts with exercise + set detail, in chronological order
  const sessions = await prisma.workoutSession.findMany({
    where: { userId },
    include: {
      exercises: {
        include: {
          exercise: { select: { id: true, name: true, muscleGroup: true } },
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
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { startedAt: "asc" },
  });

  // Build per-exercise history: Map<exerciseId, ExercisePerformance[]>
  const exerciseHistories = new Map<string, ExercisePerformance[]>();
  const exerciseMeta = new Map<string, { name: string; muscleGroup: string }>();

  for (const session of sessions) {
    for (const we of session.exercises) {
      const exId = we.exercise.id;
      const exName = we.exercise.name;
      const muscleGroup = we.exercise.muscleGroup as string;

      if (!exerciseMeta.has(exId)) {
        exerciseMeta.set(exId, { name: exName, muscleGroup });
      }

      const sets: SetPerformance[] = we.sets.map((s) => ({
        setNumber: s.setNumber,
        weight: s.weight,
        reps: s.reps,
        e1rm: epleyE1rm(s.weight, s.reps),
        rirAdjustedE1rm: rirAdjustedE1rm(s.weight, s.reps, s.rir),
      }));

      const validSets = sets.filter((s) => s.rirAdjustedE1rm !== null);
      const bestRirAdj =
        validSets.length > 0
          ? Math.max(...validSets.map((s) => s.rirAdjustedE1rm!))
          : null;
      const bestE1rm =
        sets.filter((s) => s.e1rm !== null).length > 0
          ? Math.max(...sets.filter((s) => s.e1rm !== null).map((s) => s.e1rm!))
          : null;

      const history = exerciseHistories.get(exId) ?? [];

      // PR: is current bestRirAdj strictly better than any previous session?
      const previousBest =
        history.length > 0
          ? Math.max(...history.map((h) => h.bestRirAdjustedE1rm ?? 0))
          : 0;
      const isPR = bestRirAdj !== null && bestRirAdj > previousBest;

      const perf: ExercisePerformance = {
        exerciseId: exId,
        exerciseName: exName,
        muscleGroup,
        workoutId: session.id,
        workoutDate: session.startedAt.toISOString(),
        sets,
        bestE1rm,
        bestRirAdjustedE1rm: bestRirAdj,
        volumeLoad: computeVolumeLoad(we.sets),
        isPR,
      };

      history.push(perf);
      exerciseHistories.set(exId, history);
    }
  }

  // Build progressions for each exercise
  const exerciseProgressions: ExerciseProgression[] = [];
  const recentPRs: RecentPR[] = [];

  for (const [exId, history] of exerciseHistories) {
    const meta = exerciseMeta.get(exId)!;
    const latest = history[history.length - 1];
    const previous = history.length >= 2 ? history[history.length - 2] : null;

    const status = previous
      ? classifyStatus(
          latest.bestRirAdjustedE1rm,
          previous.bestRirAdjustedE1rm,
          latest.volumeLoad,
          previous.volumeLoad,
        )
      : "INSUFFICIENT_DATA";

    const allTimePR =
      history.reduce(
        (max, h) => Math.max(max, h.bestRirAdjustedE1rm ?? 0),
        0,
      ) || null;

    const isCurrentWorkoutPR = latest.isPR;

    const e1rmChangePct =
      latest.bestRirAdjustedE1rm && previous?.bestRirAdjustedE1rm
        ? ((latest.bestRirAdjustedE1rm - previous.bestRirAdjustedE1rm) /
            previous.bestRirAdjustedE1rm) *
          100
        : null;

    const volumeChangeRatio =
      previous && previous.volumeLoad > 0
        ? latest.volumeLoad / previous.volumeLoad
        : null;

    const consecutivePlateaus = countConsecutivePlateaus(history);

    exerciseProgressions.push({
      exerciseId: exId,
      exerciseName: meta.name,
      muscleGroup: meta.muscleGroup,
      status,
      currentBestE1rm: latest.bestRirAdjustedE1rm,
      previousBestE1rm: previous?.bestRirAdjustedE1rm ?? null,
      e1rmChangePct: e1rmChangePct ? Math.round(e1rmChangePct * 10) / 10 : null,
      volumeChangeRatio:
        volumeChangeRatio ? Math.round(volumeChangeRatio * 100) / 100 : null,
      consecutivePlateaus,
      history,
      recommendation: generateRecommendation(status, consecutivePlateaus, isCurrentWorkoutPR),
      allTimePR: allTimePR ? Math.round(allTimePR * 10) / 10 : null,
      isCurrentWorkoutPR,
    });

    // Collect recent PRs
    for (const perf of history) {
      if (perf.isPR && perf.bestRirAdjustedE1rm) {
        const prSet = perf.sets
          .filter((s) => s.rirAdjustedE1rm !== null)
          .sort((a, b) => (b.rirAdjustedE1rm ?? 0) - (a.rirAdjustedE1rm ?? 0))[0];
        if (prSet) {
          recentPRs.push({
            exerciseId: exId,
            exerciseName: meta.name,
            muscleGroup: meta.muscleGroup,
            e1rm: Math.round(perf.bestRirAdjustedE1rm * 10) / 10,
            weight: prSet.weight ?? 0,
            reps: prSet.reps ?? 0,
            date: perf.workoutDate,
          });
        }
      }
    }
  }

  // Sort PRs by date descending, take most recent 5
  recentPRs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const strengthScore = computeStrengthScore(exerciseProgressions);

  return {
    strengthScore,
    recentPRs: recentPRs.slice(0, 5),
    exerciseProgressions,
    generatedAt: now.toISOString(),
  };
}
