/**
 * Recovery Service — Integration Tests
 * Tests getRecoveryReport() with mocked Prisma.
 * Verifies report structure, math properties, and edge cases.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { subDays } from "date-fns";
import { makeWorkoutSessionWithExercises } from "@/__tests__/fixtures";

// ── Mocks ─────────────────────────────────────────────────────────────────────
const prismaMock = vi.hoisted(() => ({
  workoutSession: { findMany: vi.fn() },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/logger", () => ({
  createLogger: () => ({ info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }),
}));

import { getRecoveryReport } from "@/lib/services/recovery.service";

const USER_ID = "user-test-01";

describe("getRecoveryReport", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns a complete report structure", async () => {
    prismaMock.workoutSession.findMany.mockResolvedValue([]);

    const report = await getRecoveryReport(USER_ID);

    expect(report).toMatchObject({
      recoveryScore: expect.any(Number),
      fatigueScore: expect.any(Number),
      readinessScore: expect.any(Number),
      nextRecommendedDate: expect.any(String),
      nextRecommendedDaysFromNow: expect.any(Number),
      muscleGroupFatigue: expect.any(Array),
      workoutsAnalyzed: expect.any(Number),
      generatedAt: expect.any(String),
    });
  });

  it("returns 100% recovery and 0 workouts when user has no history", async () => {
    prismaMock.workoutSession.findMany.mockResolvedValue([]);

    const report = await getRecoveryReport(USER_ID);

    expect(report.recoveryScore).toBe(100);
    expect(report.fatigueScore).toBe(0);
    expect(report.workoutsAnalyzed).toBe(0);
    expect(report.muscleGroupFatigue).toHaveLength(0);
  });

  it("recovery and fatigue scores always sum to 100", async () => {
    const session = makeWorkoutSessionWithExercises(subDays(new Date(), 1), [
      { weight: 120, reps: 8, rir: 1 },
      { weight: 120, reps: 6, rir: 2 },
    ]);
    prismaMock.workoutSession.findMany.mockResolvedValue([session]);

    const report = await getRecoveryReport(USER_ID);

    expect(report.recoveryScore + report.fatigueScore).toBe(100);
  });

  it("recovery score is within [0, 100]", async () => {
    const session = makeWorkoutSessionWithExercises(subDays(new Date(), 1), [
      { weight: 200, reps: 10, rir: 0, negatives: true, forcedReps: 3 },
    ]);
    prismaMock.workoutSession.findMany.mockResolvedValue([session]);

    const report = await getRecoveryReport(USER_ID);

    expect(report.recoveryScore).toBeGreaterThanOrEqual(0);
    expect(report.recoveryScore).toBeLessThanOrEqual(100);
  });

  it("a workout 24h ago results in lower recovery than no workout at all", async () => {
    // No workout → 100%
    prismaMock.workoutSession.findMany.mockResolvedValue([]);
    const { recoveryScore: noWorkout } = await getRecoveryReport(USER_ID);

    // Hard workout yesterday
    const session = makeWorkoutSessionWithExercises(subDays(new Date(), 1), [
      { weight: 150, reps: 10, rir: 0 },
      { weight: 150, reps: 8, rir: 1 },
    ]);
    prismaMock.workoutSession.findMany.mockResolvedValue([session]);
    const { recoveryScore: withWorkout } = await getRecoveryReport(USER_ID);

    expect(withWorkout).toBeLessThan(noWorkout);
  });

  it("a workout 7 days ago has less residual fatigue than yesterday's workout", async () => {
    const setDef = [{ weight: 120, reps: 8, rir: 2 }];

    const sessionYesterday = makeWorkoutSessionWithExercises(subDays(new Date(), 1), setDef);
    prismaMock.workoutSession.findMany.mockResolvedValue([sessionYesterday]);
    const { recoveryScore: recent } = await getRecoveryReport(USER_ID);

    const sessionWeekAgo = makeWorkoutSessionWithExercises(subDays(new Date(), 7), setDef);
    prismaMock.workoutSession.findMany.mockResolvedValue([sessionWeekAgo]);
    const { recoveryScore: older } = await getRecoveryReport(USER_ID);

    expect(older).toBeGreaterThan(recent);
  });

  it("counts only the sessions returned from Prisma", async () => {
    const sessions = [
      makeWorkoutSessionWithExercises(subDays(new Date(), 1)),
      makeWorkoutSessionWithExercises(subDays(new Date(), 3)),
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const report = await getRecoveryReport(USER_ID);

    expect(report.workoutsAnalyzed).toBe(2);
  });

  it("per-muscle fatigue entries have required fields", async () => {
    const session = makeWorkoutSessionWithExercises(subDays(new Date(), 1));
    prismaMock.workoutSession.findMany.mockResolvedValue([session]);

    const report = await getRecoveryReport(USER_ID);

    for (const mf of report.muscleGroupFatigue) {
      expect(mf).toHaveProperty("muscleGroup");
      expect(mf).toHaveProperty("fatigueScore");
      expect(mf).toHaveProperty("recoveryPct");
      expect(mf).toHaveProperty("halfLifeHours");
      expect(mf).toHaveProperty("estimatedRecoveredAt");
      expect(mf.fatigueScore + mf.recoveryPct).toBeCloseTo(100, 0);
    }
  });

  it("queries sessions from the correct user", async () => {
    prismaMock.workoutSession.findMany.mockResolvedValue([]);
    await getRecoveryReport("specific-user-id");
    expect(prismaMock.workoutSession.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ userId: "specific-user-id" }) }),
    );
  });
});
