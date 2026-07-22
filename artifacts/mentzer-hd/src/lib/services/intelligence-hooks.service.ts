/**
 * Intelligence Hooks
 * ──────────────────
 * Post-save analysis that fires notifications based on workout data.
 * All functions are non-blocking — call with void, never await.
 */

import { prisma } from "@/lib/prisma";
import { notifyPR, notifyPlateau } from "@/lib/services/notification.service";
import { createLogger } from "@/lib/logger";

const log = createLogger("intelligence-hooks");

// Epley e1RM: weight × (1 + reps / 30), adjusted for RIR
function computeE1RM(
  weight: number,
  reps: number,
  rir: number | null,
): number {
  const effectiveReps = reps + (rir ?? 0);
  if (effectiveReps <= 0 || weight <= 0) return 0;
  return weight * (1 + effectiveReps / 30);
}

// Best e1RM across all sets in an exercise entry
function bestSetE1RM(
  sets: Array<{ weight: number | null; reps: number | null; rir: number | null }>,
): number {
  return sets.reduce((best, s) => {
    if (!s.weight || !s.reps) return best;
    return Math.max(best, computeE1RM(s.weight, s.reps, s.rir));
  }, 0);
}

/**
 * Called after a workout is saved.
 * Checks every exercise for a new PR or a plateau, then fires notifications.
 * Non-blocking — surround the call site with void and catch.
 */
export async function analyzeWorkoutForNotifications(
  userId: string,
  workoutSessionId: string,
): Promise<void> {
  try {
    // Load the just-saved session with all sets
    const session = await prisma.workoutSession.findUnique({
      where: { id: workoutSessionId },
      include: {
        exercises: {
          include: {
            exercise: { select: { id: true, name: true } },
            sets: true,
          },
        },
      },
    });
    if (!session) return;

    for (const entry of session.exercises) {
      const { exercise, sets } = entry;
      const currentE1RM = bestSetE1RM(sets);
      if (currentE1RM <= 0) continue;

      // ── PR check ──────────────────────────────────────────────────────────
      // Get all previous sessions for this exercise (excluding this one)
      const previousEntries = await prisma.workoutExercise.findMany({
        where: {
          exerciseId: exercise.id,
          workoutSession: { userId, id: { not: workoutSessionId } },
        },
        include: { sets: true },
        orderBy: { workoutSession: { startedAt: "desc" } },
        take: 20,
      });

      const historicalBest = previousEntries.reduce((best, e) => {
        return Math.max(best, bestSetE1RM(e.sets));
      }, 0);

      if (currentE1RM > historicalBest) {
        void notifyPR(userId, exercise.name, exercise.id, currentE1RM);
      }

      // ── Plateau check ─────────────────────────────────────────────────────
      // Plateau = last 4 sessions with this exercise show no e1RM improvement
      if (previousEntries.length >= 3) {
        const recentE1RMs = previousEntries.slice(0, 3).map((e) =>
          bestSetE1RM(e.sets),
        );
        const allFlat = recentE1RMs.every(
          (e) => Math.abs(e - recentE1RMs[0]) / Math.max(recentE1RMs[0], 1) < 0.02,
        );
        // Current session also shows no improvement vs recent average
        const recentAvg =
          recentE1RMs.reduce((a, b) => a + b, 0) / recentE1RMs.length;
        const noProgress =
          allFlat && currentE1RM < recentAvg * 1.02 && currentE1RM > historicalBest * 0;

        if (noProgress && historicalBest > 0) {
          void notifyPlateau(userId, exercise.name, exercise.id, 4);
        }
      }
    }
  } catch (err) {
    log.error("analyzeWorkoutForNotifications failed", err as Error);
  }
}
