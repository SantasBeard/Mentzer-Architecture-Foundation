/**
 * Progression Engine — Unit Tests
 * Tests every exported pure function with known inputs and expected outputs.
 * No Prisma, no network, no side effects.
 */

import { describe, it, expect } from "vitest";
import {
  epleyE1rm,
  rirAdjustedE1rm,
  computeVolumeLoad,
  classifyStatus,
  generateRecommendation,
  countConsecutivePlateaus,
  computeStrengthScore,
} from "@/lib/services/progression.service";
import {
  makeExercisePerformance,
  makeExerciseProgression,
} from "@/__tests__/fixtures";

// ─── epleyE1rm ────────────────────────────────────────────────────────────────

describe("epleyE1rm", () => {
  it("returns null for null weight", () => expect(epleyE1rm(null, 10)).toBeNull());
  it("returns null for null reps", () => expect(epleyE1rm(100, null)).toBeNull());
  it("returns null for zero weight", () => expect(epleyE1rm(0, 10)).toBeNull());
  it("returns null for zero reps", () => expect(epleyE1rm(100, 0)).toBeNull());
  it("returns null for negative reps", () => expect(epleyE1rm(100, -1)).toBeNull());

  it("returns weight unchanged for 1-rep set (true 1RM)", () => {
    expect(epleyE1rm(120, 1)).toBe(120);
  });

  it("computes 100kg × 10 reps correctly", () => {
    // 100 × (1 + 10/30) = 100 × 1.3333 ≈ 133.33
    expect(epleyE1rm(100, 10)).toBeCloseTo(133.33, 1);
  });

  it("computes 80kg × 5 reps correctly", () => {
    // 80 × (1 + 5/30) = 80 × 1.1667 ≈ 93.33
    expect(epleyE1rm(80, 5)).toBeCloseTo(93.33, 1);
  });

  it("higher weight at same reps → higher e1RM", () => {
    expect(epleyE1rm(110, 8)!).toBeGreaterThan(epleyE1rm(100, 8)!);
  });

  it("same weight, more reps → higher e1RM", () => {
    expect(epleyE1rm(100, 12)!).toBeGreaterThan(epleyE1rm(100, 8)!);
  });
});

// ─── rirAdjustedE1rm ─────────────────────────────────────────────────────────

describe("rirAdjustedE1rm", () => {
  it("returns null for invalid inputs", () => {
    expect(rirAdjustedE1rm(null, 8, 2)).toBeNull();
    expect(rirAdjustedE1rm(100, null, 2)).toBeNull();
    expect(rirAdjustedE1rm(0, 8, 2)).toBeNull();
    expect(rirAdjustedE1rm(100, 0, 2)).toBeNull();
  });

  it("RIR 0 → same as Epley (already at failure)", () => {
    // effectiveReps = 8 + 0 = 8 → same as epleyE1rm(100, 8)
    expect(rirAdjustedE1rm(100, 8, 0)).toBeCloseTo(epleyE1rm(100, 8)!, 5);
  });

  it("RIR 2 adds 2 effective reps", () => {
    // effectiveReps = 8 + 2 = 10 → same as epleyE1rm(100, 10)
    expect(rirAdjustedE1rm(100, 8, 2)).toBeCloseTo(epleyE1rm(100, 10)!, 5);
  });

  it("clamps RIR to 5 (RIR 10 → RIR 5)", () => {
    const at5 = rirAdjustedE1rm(100, 8, 5);
    const at10 = rirAdjustedE1rm(100, 8, 10);
    expect(at5).toBeCloseTo(at10!, 5);
  });

  it("null RIR treated as 0 (failure)", () => {
    expect(rirAdjustedE1rm(100, 8, null)).toBeCloseTo(epleyE1rm(100, 8)!, 5);
  });

  it("higher RIR → higher e1RM estimate (further from failure = more left in tank)", () => {
    expect(rirAdjustedE1rm(100, 8, 3)!).toBeGreaterThan(rirAdjustedE1rm(100, 8, 1)!);
  });
});

// ─── computeVolumeLoad ───────────────────────────────────────────────────────

describe("computeVolumeLoad", () => {
  it("returns 0 for empty sets", () => {
    expect(computeVolumeLoad([])).toBe(0);
  });

  it("returns 0 when all weights/reps are null", () => {
    expect(computeVolumeLoad([{ weight: null, reps: null }])).toBe(0);
  });

  it("sums weight × reps across all sets", () => {
    const sets = [
      { weight: 100, reps: 10 }, // 1000
      { weight: 100, reps: 8 },  // 800
      { weight: 90,  reps: 6 },  // 540
    ];
    expect(computeVolumeLoad(sets)).toBe(2340);
  });

  it("treats null weight/reps as 0", () => {
    expect(computeVolumeLoad([{ weight: null, reps: 10 }, { weight: 100, reps: null }])).toBe(0);
  });
});

// ─── classifyStatus ───────────────────────────────────────────────────────────

describe("classifyStatus", () => {
  it("returns INSUFFICIENT_DATA when either e1RM is null", () => {
    expect(classifyStatus(null, 100, 1000, 1000)).toBe("INSUFFICIENT_DATA");
    expect(classifyStatus(100, null, 1000, 1000)).toBe("INSUFFICIENT_DATA");
    expect(classifyStatus(null, null, 1000, 1000)).toBe("INSUFFICIENT_DATA");
  });

  it("IMPROVED: e1RM increased by ≥ 2.5%", () => {
    // +3% e1RM
    expect(classifyStatus(103, 100, 1000, 1000)).toBe("IMPROVED");
    // exactly 2.5%
    expect(classifyStatus(102.5, 100, 1000, 1000)).toBe("IMPROVED");
  });

  it("IMPROVED: volume increased by ≥ 5% even if e1RM flat", () => {
    // +6% volume, e1RM unchanged
    expect(classifyStatus(100, 100, 1060, 1000)).toBe("IMPROVED");
  });

  it("REGRESSED: e1RM dropped by ≥ 2.5%", () => {
    expect(classifyStatus(97, 100, 1000, 1000)).toBe("REGRESSED");
    expect(classifyStatus(97.5, 100, 1000, 1000)).toBe("REGRESSED");
  });

  it("REGRESSED: volume dropped by ≥ 10% even if e1RM flat", () => {
    expect(classifyStatus(100, 100, 880, 1000)).toBe("REGRESSED");
  });

  it("PLATEAU: e1RM and volume within thresholds", () => {
    // +1% e1RM, +2% volume → neither threshold crossed
    expect(classifyStatus(101, 100, 1020, 1000)).toBe("PLATEAU");
  });

  it("PLATEAU: exactly flat across sessions", () => {
    expect(classifyStatus(100, 100, 1000, 1000)).toBe("PLATEAU");
  });

  it("IMPROVED overrides REGRESSED (e1RM wins when e1RM ≥ +2.5%)", () => {
    // e1RM up 5%, volume down 15%
    expect(classifyStatus(105, 100, 850, 1000)).toBe("IMPROVED");
  });

  it("treats previousVol = 0 as 0% volume change", () => {
    // No division by zero; volChangePct stays 0
    expect(classifyStatus(100, 100, 0, 0)).toBe("PLATEAU");
  });
});

// ─── generateRecommendation ───────────────────────────────────────────────────

describe("generateRecommendation", () => {
  it("celebrates a PR", () => {
    const msg = generateRecommendation("IMPROVED", 0, true);
    expect(msg.toLowerCase()).toContain("personal record");
  });

  it("IMPROVED → suggests adding 2.5 kg", () => {
    const msg = generateRecommendation("IMPROVED", 0, false);
    expect(msg).toContain("2.5 kg");
  });

  it("PLATEAU 1-2 sessions → stay consistent", () => {
    expect(generateRecommendation("PLATEAU", 1, false)).toContain("consistent");
    expect(generateRecommendation("PLATEAU", 2, false)).toContain("consistent");
  });

  it("PLATEAU 3-4 sessions → suggests changing stimulus", () => {
    const msg3 = generateRecommendation("PLATEAU", 3, false);
    const msg4 = generateRecommendation("PLATEAU", 4, false);
    expect(msg3).toMatch(/2\.5 kg|rep range/i);
    expect(msg4).toMatch(/2\.5 kg|rep range/i);
  });

  it("PLATEAU 5+ sessions → recommends deload", () => {
    const msg = generateRecommendation("PLATEAU", 5, false);
    expect(msg.toLowerCase()).toContain("deload");
  });

  it("REGRESSED → suggests rest and recovery", () => {
    const msg = generateRecommendation("REGRESSED", 0, false);
    expect(msg.toLowerCase()).toMatch(/fatigue|recovery|rest/);
  });

  it("INSUFFICIENT_DATA → asks for more sessions", () => {
    const msg = generateRecommendation("INSUFFICIENT_DATA", 0, false);
    expect(msg.toLowerCase()).toContain("log");
  });

  it("PR flag overrides REGRESSED status", () => {
    // If somehow a PR and REGRESSED (edge case), PR message wins
    const msg = generateRecommendation("REGRESSED", 0, true);
    expect(msg.toLowerCase()).toContain("personal record");
  });
});

// ─── countConsecutivePlateaus ─────────────────────────────────────────────────

describe("countConsecutivePlateaus", () => {
  it("returns 0 for fewer than 2 sessions", () => {
    expect(countConsecutivePlateaus([])).toBe(0);
    expect(countConsecutivePlateaus([makeExercisePerformance(100, 1000)])).toBe(0);
  });

  it("returns 0 when last session improved", () => {
    const history = [
      makeExercisePerformance(100, 1000),
      makeExercisePerformance(106, 1000), // +6% → IMPROVED
    ];
    expect(countConsecutivePlateaus(history)).toBe(0);
  });

  it("counts 1 plateau (flat latest session)", () => {
    const history = [
      makeExercisePerformance(100, 1000),
      makeExercisePerformance(100, 1000), // PLATEAU
    ];
    expect(countConsecutivePlateaus(history)).toBe(1);
  });

  it("counts consecutive plateaus from the end", () => {
    const history = [
      makeExercisePerformance(100, 1000), // baseline
      makeExercisePerformance(110, 1000), // IMPROVED — resets count
      makeExercisePerformance(110, 1000), // PLATEAU (1)
      makeExercisePerformance(110, 1000), // PLATEAU (2)
      makeExercisePerformance(110, 1000), // PLATEAU (3)
    ];
    expect(countConsecutivePlateaus(history)).toBe(3);
  });

  it("stops counting when it finds an improved session", () => {
    const history = [
      makeExercisePerformance(100, 1000),
      makeExercisePerformance(110, 1000), // IMPROVED — breaks chain
      makeExercisePerformance(110, 1000), // PLATEAU (1)
      makeExercisePerformance(110, 1000), // PLATEAU (2)
    ];
    expect(countConsecutivePlateaus(history)).toBe(2);
  });

  it("counts regressed sessions as part of plateau chain", () => {
    const history = [
      makeExercisePerformance(100, 1000),
      makeExercisePerformance(95, 1000),  // REGRESSED (1)
      makeExercisePerformance(95, 1000),  // PLATEAU   (2)
    ];
    expect(countConsecutivePlateaus(history)).toBe(2);
  });
});

// ─── computeStrengthScore ─────────────────────────────────────────────────────

describe("computeStrengthScore", () => {
  it("returns 0 with no progressions", () => {
    expect(computeStrengthScore([])).toBe(0);
  });

  it("returns 0 when all exercises have INSUFFICIENT_DATA status", () => {
    const progs = [makeExerciseProgression("Unknown Exercise", null, "INSUFFICIENT_DATA")];
    expect(computeStrengthScore(progs)).toBe(0);
  });

  it("scores 100% when benchmark e1RM is met (Barbell Bench Press = 100kg)", () => {
    // Benchmark for "Barbell Bench Press" = 100 kg
    const progs = [makeExerciseProgression("Barbell Bench Press", 100, "IMPROVED")];
    expect(computeStrengthScore(progs)).toBe(100);
  });

  it("scores 50% when at half the benchmark", () => {
    const progs = [makeExerciseProgression("Barbell Bench Press", 50, "PLATEAU")];
    expect(computeStrengthScore(progs)).toBe(50);
  });

  it("caps at 100% even if above benchmark", () => {
    const progs = [makeExerciseProgression("Barbell Bench Press", 200, "IMPROVED")];
    expect(computeStrengthScore(progs)).toBe(100);
  });

  it("falls back to volume-progression ratio for non-benchmark exercises", () => {
    const progs = [
      makeExerciseProgression("Cable Flye", 80, "IMPROVED"),  // 1/1 improved
      makeExerciseProgression("Pec Deck",   60, "PLATEAU"),   // 0/1 improved
    ];
    // Fallback: 1 improved / 2 total = 0.5 × 60 = 30
    expect(computeStrengthScore(progs)).toBe(30);
  });

  it("averages benchmark scores across multiple benchmark exercises", () => {
    const progs = [
      makeExerciseProgression("Barbell Bench Press", 100, "IMPROVED"),  // 100% of 100
      makeExerciseProgression("Conventional Deadlift", 80, "PLATEAU"),  // 50% of 160
    ];
    // avg = (1.0 + 0.5) / 2 × 100 = 75
    expect(computeStrengthScore(progs)).toBe(75);
  });
});
