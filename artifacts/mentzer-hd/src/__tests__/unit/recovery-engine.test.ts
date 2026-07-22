/**
 * Recovery Engine — Unit Tests
 * Tests every exported pure function with deterministic math.
 * No Prisma, no network, no side effects.
 */

import { describe, it, expect } from "vitest";
import {
  computeIntensityLoad,
  decayFraction,
  normaliseLoad,
  computeRecoveryScore,
  computeReadinessScore,
} from "@/lib/services/recovery.service";

// ─── computeIntensityLoad ─────────────────────────────────────────────────────

describe("computeIntensityLoad", () => {
  const base = { weight: 100, reps: 10, rir: 5, forcedReps: 0, negatives: false, tempo: null };

  it("returns 0 for null/zero weight", () => {
    expect(computeIntensityLoad({ ...base, weight: null }, false)).toBe(0);
    expect(computeIntensityLoad({ ...base, weight: 0 }, false)).toBe(0);
  });

  it("returns 0 for null/zero reps", () => {
    expect(computeIntensityLoad({ ...base, reps: null }, false)).toBe(0);
    expect(computeIntensityLoad({ ...base, reps: 0 }, false)).toBe(0);
  });

  it("applies no modifier at RIR 5 (isolation, no extras)", () => {
    // rirMult=1, tempoMult=1, forcedMult=1, negMult=1, catMult=1 → rawLoad = 1000
    expect(computeIntensityLoad(base, false)).toBe(1000);
  });

  it("doubles stimulus at RIR 0 (training to failure)", () => {
    // rirMult = 1 + (5 − 0) × 0.2 = 2.0
    expect(computeIntensityLoad({ ...base, rir: 0 }, false)).toBeCloseTo(2000, 5);
  });

  it("applies RIR 3 correctly (rirMult = 1.4)", () => {
    expect(computeIntensityLoad({ ...base, rir: 3 }, false)).toBeCloseTo(1400, 5);
  });

  it("clamps RIR above 5 to 5 (no extra multiplier)", () => {
    const at5 = computeIntensityLoad({ ...base, rir: 5 }, false);
    const at10 = computeIntensityLoad({ ...base, rir: 10 }, false);
    expect(at5).toBe(at10);
  });

  it("applies slow eccentric tempo multiplier (4s ecc → 1.1×)", () => {
    // eccentric=4: tempoMult = 1 + (4−2)×0.05 = 1.1
    expect(computeIntensityLoad({ ...base, tempo: "4020" }, false)).toBeCloseTo(1100, 5);
  });

  it("applies no extra multiplier for 2s eccentric", () => {
    expect(computeIntensityLoad({ ...base, tempo: "2020" }, false)).toBeCloseTo(1000, 5);
  });

  it("applies forced reps multiplier (3 forced → 1.3×)", () => {
    expect(computeIntensityLoad({ ...base, forcedReps: 3 }, false)).toBeCloseTo(1300, 5);
  });

  it("applies negatives multiplier (1.2×)", () => {
    expect(computeIntensityLoad({ ...base, negatives: true }, false)).toBeCloseTo(1200, 5);
  });

  it("applies compound category multiplier (1.15×)", () => {
    expect(computeIntensityLoad(base, true)).toBeCloseTo(1150, 5);
  });

  it("compounds all modifiers multiplicatively", () => {
    // rir=0 (2.0) × tempo=4020 (1.1) × forcedReps=2 (1.2) × negatives (1.2) × compound (1.15)
    const expected = 1000 * 2.0 * 1.1 * 1.2 * 1.2 * 1.15;
    const set = { weight: 100, reps: 10, rir: 0, forcedReps: 2, negatives: true, tempo: "4020" };
    expect(computeIntensityLoad(set, true)).toBeCloseTo(expected, 2);
  });

  it("handles null tempo as 2s eccentric (no bonus)", () => {
    const withNull = computeIntensityLoad({ ...base, tempo: null }, false);
    const with2s = computeIntensityLoad({ ...base, tempo: "2020" }, false);
    expect(withNull).toBeCloseTo(with2s, 5);
  });
});

// ─── decayFraction ────────────────────────────────────────────────────────────

describe("decayFraction", () => {
  it("returns exactly 1.0 at t = 0 (full fatigue present)", () => {
    expect(decayFraction(0, 60)).toBe(1.0);
  });

  it("returns exactly 0.5 at t = halfLife (compound = 60h)", () => {
    expect(decayFraction(60, 60)).toBeCloseTo(0.5, 10);
  });

  it("returns 0.25 at t = 2 × halfLife", () => {
    expect(decayFraction(120, 60)).toBeCloseTo(0.25, 10);
  });

  it("returns exactly 0.5 at t = ISOLATION halfLife (48h)", () => {
    expect(decayFraction(48, 48)).toBeCloseTo(0.5, 10);
  });

  it("compound (60h) retains more fatigue than isolation (48h) at same elapsed time", () => {
    const t = 36; // midway point — compound not yet at half, isolation past 3/4
    expect(decayFraction(t, 60)).toBeGreaterThan(decayFraction(t, 48));
  });

  it("approaches 0 at very large t", () => {
    expect(decayFraction(10_000, 60)).toBeCloseTo(0, 5);
  });
});

// ─── normaliseLoad ────────────────────────────────────────────────────────────

describe("normaliseLoad", () => {
  it("returns 0 for zero load (no fatigue)", () => {
    expect(normaliseLoad(0)).toBe(0);
  });

  it("returns ≈ 63.2% at REFERENCE_LOAD (350) — logistic midpoint", () => {
    // 100 × (1 − e^−1) ≈ 63.212
    expect(normaliseLoad(350)).toBeCloseTo(63.212, 1);
  });

  it("returns ≈ 86.5% at 2 × REFERENCE_LOAD", () => {
    // 100 × (1 − e^−2) ≈ 86.466
    expect(normaliseLoad(700)).toBeCloseTo(86.466, 1);
  });

  it("never reaches 100 (asymptotic upper bound)", () => {
    // At 10× REFERENCE_LOAD: 100 × (1 − e^−10) ≈ 99.9954 — mathematically < 100
    // (1_000_000 causes IEEE 754 underflow to exactly 0, making the result exactly 100)
    const highLoad = normaliseLoad(3500); // 10× reference = well past saturation
    expect(highLoad).toBeLessThan(100);
    expect(highLoad).toBeGreaterThan(99.9);
  });

  it("is strictly monotonically increasing", () => {
    const loads = [0, 100, 200, 350, 500, 700, 1000];
    for (let i = 1; i < loads.length; i++) {
      expect(normaliseLoad(loads[i])).toBeGreaterThan(normaliseLoad(loads[i - 1]));
    }
  });
});

// ─── computeRecoveryScore ─────────────────────────────────────────────────────

describe("computeRecoveryScore", () => {
  it("returns 100 for empty map (no training history)", () => {
    expect(computeRecoveryScore(new Map())).toBe(100);
  });

  it("applies single-muscle weighted average correctly", () => {
    // LEGS weight=3, fatigue=60 → weightedFatigue=60 → score=40
    expect(computeRecoveryScore(new Map([["LEGS", 60]]))).toBeCloseTo(40, 5);
  });

  it("weights LEGS (3) heavier than BICEPS (1) at same fatigue", () => {
    const legsDominated = computeRecoveryScore(new Map([["LEGS", 80], ["BICEPS", 20]]));
    // weightedFatigue = (80×3 + 20×1)/(3+1) = 260/4 = 65 → score = 35
    expect(legsDominated).toBeCloseTo(35, 5);
  });

  it("BACK (3) and CHEST (2) combined score", () => {
    // (50×3 + 50×2)/(3+2) = 250/5 = 50 → score = 50
    expect(computeRecoveryScore(new Map([["BACK", 50], ["CHEST", 50]]))).toBeCloseTo(50, 5);
  });

  it("uses weight 1.0 for unknown muscle groups", () => {
    // Known: BICEPS=1, Unknown: ALIEN=1 (default)
    const withKnown = computeRecoveryScore(new Map([["BICEPS", 50]]));
    const withUnknown = computeRecoveryScore(new Map([["ALIEN_MUSCLE", 50]]));
    // Both weight=1 → same score
    expect(withKnown).toBeCloseTo(withUnknown, 5);
  });

  it("clamps score to [0, 100]", () => {
    // Fatigue > 100 is theoretically possible in transient states
    const score = computeRecoveryScore(new Map([["LEGS", 200]]));
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

// ─── computeReadinessScore ────────────────────────────────────────────────────

describe("computeReadinessScore", () => {
  const ref = new Date("2024-01-10T12:00:00Z");

  it("returns min(100, recovery) when no last workout date", () => {
    expect(computeReadinessScore(80, null, ref)).toBe(80);
    expect(computeReadinessScore(150, null, ref)).toBe(100); // clamps to 100
  });

  it("0 days rest → restReadiness = 0 → readiness = recovery × 0.6", () => {
    // daysSince=0: restReadiness=0/3=0 → 80×0.6 + 0×40 = 48
    expect(computeReadinessScore(80, ref, ref)).toBeCloseTo(48, 1);
  });

  it("1 day rest → restReadiness = 1/3 ≈ 0.333", () => {
    const lastWorkout = new Date("2024-01-09T12:00:00Z");
    // 80×0.6 + (1/3)×40 = 48 + 13.33 ≈ 61.33
    expect(computeReadinessScore(80, lastWorkout, ref)).toBeCloseTo(61.33, 1);
  });

  it("3 days rest → restReadiness = 1.0 → peak (within optimal window)", () => {
    const lastWorkout = new Date("2024-01-07T12:00:00Z");
    // 80×0.6 + 1×40 = 88
    expect(computeReadinessScore(80, lastWorkout, ref)).toBeCloseTo(88, 1);
  });

  it("5 days rest → still peak restReadiness (days 3–7 window)", () => {
    const lastWorkout = new Date("2024-01-05T12:00:00Z");
    expect(computeReadinessScore(80, lastWorkout, ref)).toBeCloseTo(88, 1);
  });

  it("7 days rest → restReadiness still 1.0 (boundary)", () => {
    const lastWorkout = new Date("2024-01-03T12:00:00Z");
    expect(computeReadinessScore(80, lastWorkout, ref)).toBeCloseTo(88, 1);
  });

  it("10 days rest → restReadiness decays (detraining signal)", () => {
    // days=10: restReadiness = max(0, 1−(10−7)×0.1) = 0.7
    // 80×0.6 + 0.7×40 = 48 + 28 = 76
    const lastWorkout = new Date("2023-12-31T12:00:00Z");
    expect(computeReadinessScore(80, lastWorkout, ref)).toBeCloseTo(76, 1);
  });

  it("clamps readiness to [0, 100]", () => {
    const lastWorkout = new Date("2024-01-07T12:00:00Z");
    expect(computeReadinessScore(0, lastWorkout, ref)).toBeGreaterThanOrEqual(0);
    expect(computeReadinessScore(100, lastWorkout, ref)).toBeLessThanOrEqual(100);
  });
});
