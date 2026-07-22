/**
 * Progression Service — Integration Tests
 * Tests getProgressionReport() with mocked Prisma.
 * Verifies PR detection, plateau counting, status classification,
 * strength score, and report structure.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mocks ─────────────────────────────────────────────────────────────────────
const prismaMock = vi.hoisted(() => ({
  workoutSession: { findMany: vi.fn() },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/logger", () => ({
  createLogger: () => ({ info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }),
}));

import { getProgressionReport } from "@/lib/services/progression.service";

const USER_ID = "user-test-01";

// ── Fixture builder ───────────────────────────────────────────────────────────

function buildSession(
  id: string,
  date: string,
  exerciseId: string,
  exerciseName: string,
  sets: Array<{ weight: number; reps: number; rir?: number }>,
) {
  return {
    id,
    userId: USER_ID,
    name: "Test Workout",
    startedAt: new Date(date),
    exercises: [
      {
        id: `we-${id}`,
        exerciseId,
        orderIndex: 0,
        notes: null,
        exercise: { id: exerciseId, name: exerciseName, muscleGroup: "CHEST" },
        sets: sets.map((s, i) => ({
          id: `set-${id}-${i}`,
          setNumber: i + 1,
          weight: s.weight,
          reps: s.reps,
          rir: s.rir ?? null,
        })),
      },
    ],
  };
}

describe("getProgressionReport", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns a complete report structure", async () => {
    prismaMock.workoutSession.findMany.mockResolvedValue([]);
    const report = await getProgressionReport(USER_ID);
    expect(report).toMatchObject({
      strengthScore: expect.any(Number),
      recentPRs: expect.any(Array),
      exerciseProgressions: expect.any(Array),
      generatedAt: expect.any(String),
    });
  });

  it("returns empty progressions for user with no workouts", async () => {
    prismaMock.workoutSession.findMany.mockResolvedValue([]);
    const report = await getProgressionReport(USER_ID);
    expect(report.exerciseProgressions).toHaveLength(0);
    expect(report.recentPRs).toHaveLength(0);
    expect(report.strengthScore).toBe(0);
  });

  it("detects a PR in the first session for an exercise", async () => {
    const sessions = [
      buildSession("s1", "2024-01-01", "ex-bench", "Barbell Bench Press", [
        { weight: 100, reps: 8, rir: 2 },
      ]),
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const report = await getProgressionReport(USER_ID);
    const bench = report.exerciseProgressions.find((p) => p.exerciseId === "ex-bench")!;

    expect(bench.isCurrentWorkoutPR).toBe(true);
    expect(report.recentPRs).toHaveLength(1);
    expect(report.recentPRs[0].exerciseName).toBe("Barbell Bench Press");
  });

  it("classifies session as IMPROVED when e1RM increases by ≥ 2.5%", async () => {
    // Session 1: 100kg × 8 reps (RIR-adj e1RM ≈ 133.3 at RIR 2)
    // Session 2: 106kg × 8 reps (RIR-adj e1RM ≈ 141.3 at RIR 2) → +6%
    const sessions = [
      buildSession("s1", "2024-01-01", "ex-bench", "Barbell Bench Press", [{ weight: 100, reps: 8, rir: 2 }]),
      buildSession("s2", "2024-01-08", "ex-bench", "Barbell Bench Press", [{ weight: 106, reps: 8, rir: 2 }]),
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const report = await getProgressionReport(USER_ID);
    const bench = report.exerciseProgressions.find((p) => p.exerciseId === "ex-bench")!;

    expect(bench.status).toBe("IMPROVED");
    expect(bench.isCurrentWorkoutPR).toBe(true);
  });

  it("classifies session as PLATEAU when e1RM stays flat", async () => {
    const sessions = [
      buildSession("s1", "2024-01-01", "ex-bench", "Bench", [{ weight: 100, reps: 8 }]),
      buildSession("s2", "2024-01-08", "ex-bench", "Bench", [{ weight: 100, reps: 8 }]),
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const { exerciseProgressions } = await getProgressionReport(USER_ID);
    expect(exerciseProgressions[0].status).toBe("PLATEAU");
  });

  it("classifies session as REGRESSED when e1RM drops by ≥ 2.5%", async () => {
    const sessions = [
      buildSession("s1", "2024-01-01", "ex-bench", "Bench", [{ weight: 100, reps: 8 }]),
      buildSession("s2", "2024-01-08", "ex-bench", "Bench", [{ weight: 95, reps: 8 }]),  // -5%
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const { exerciseProgressions } = await getProgressionReport(USER_ID);
    expect(exerciseProgressions[0].status).toBe("REGRESSED");
  });

  it("returns INSUFFICIENT_DATA for exercise with only one session", async () => {
    const sessions = [
      buildSession("s1", "2024-01-01", "ex-curl", "Barbell Curl", [{ weight: 40, reps: 10 }]),
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const { exerciseProgressions } = await getProgressionReport(USER_ID);
    expect(exerciseProgressions[0].status).toBe("INSUFFICIENT_DATA");
  });

  it("computes strength score based on Barbell Bench Press benchmark (100kg)", async () => {
    // Reach benchmark (100kg e1RM) → should score near 100%
    const sessions = [
      buildSession("s1", "2024-01-01", "ex-bench", "Barbell Bench Press", [{ weight: 100, reps: 1 }]),
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const { strengthScore } = await getProgressionReport(USER_ID);
    expect(strengthScore).toBe(100);
  });

  it("limits recentPRs to the 5 most recent", async () => {
    // Create 7 sessions with increasing weight (each is a PR)
    const sessions = Array.from({ length: 7 }, (_, i) =>
      buildSession(`s${i}`, `2024-01-0${i + 1}`, "ex-bench", "Bench", [
        { weight: 100 + i * 5, reps: 8 },
      ]),
    );
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const { recentPRs } = await getProgressionReport(USER_ID);
    expect(recentPRs.length).toBeLessThanOrEqual(5);
  });

  it("tracks separate histories for different exercises", async () => {
    const sessions = [
      {
        id: "s1",
        userId: USER_ID,
        name: "Full Body",
        startedAt: new Date("2024-01-01"),
        exercises: [
          {
            id: "we-1",
            exerciseId: "ex-bench",
            orderIndex: 0,
            notes: null,
            exercise: { id: "ex-bench", name: "Bench Press", muscleGroup: "CHEST" },
            sets: [{ id: "set-1", setNumber: 1, weight: 100, reps: 8, rir: null }],
          },
          {
            id: "we-2",
            exerciseId: "ex-squat",
            orderIndex: 1,
            notes: null,
            exercise: { id: "ex-squat", name: "Back Squat", muscleGroup: "LEGS" },
            sets: [{ id: "set-2", setNumber: 1, weight: 130, reps: 6, rir: null }],
          },
        ],
      },
    ];
    prismaMock.workoutSession.findMany.mockResolvedValue(sessions);

    const { exerciseProgressions } = await getProgressionReport(USER_ID);
    expect(exerciseProgressions).toHaveLength(2);
    const ids = exerciseProgressions.map((p) => p.exerciseId);
    expect(ids).toContain("ex-bench");
    expect(ids).toContain("ex-squat");
  });
});
