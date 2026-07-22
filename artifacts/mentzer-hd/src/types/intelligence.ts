// ─── Intelligence Engine Types ────────────────────────────────────────────────
// Shared types for the Recovery Engine and Progression Engine.

// ═══════════════════════════════════════════════════════════════════════════════
// RECOVERY ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

/** Fatigue state of a single muscle group at the moment of calculation. */
export interface MuscleGroupFatigue {
  muscleGroup: string;
  /** 0 = no fatigue, 100 = maximally fatigued */
  fatigueScore: number;
  /** 0 = not recovered, 100 = fully recovered (inverse of fatigueScore) */
  recoveryPct: number;
  /** Half-life used for this group's decay (hours) */
  halfLifeHours: number;
  /** ISO date string when this muscle group is estimated to be ≥80% recovered */
  estimatedRecoveredAt: string;
}

export interface RecoveryReport {
  /** Overall systemic recovery (0–100). Weighted average across trained muscles. */
  recoveryScore: number;
  /** Overall systemic fatigue (0–100). 100 − recoveryScore. */
  fatigueScore: number;
  /**
   * Readiness to train (0–100). Combines recovery score with rest-day pattern.
   * Peaks after the optimal rest window; decays slightly if too many days pass.
   */
  readinessScore: number;
  /**
   * ISO datetime of the recommended next workout.
   * The earliest future moment when readinessScore ≥ 70.
   */
  nextRecommendedDate: string;
  /** How many days (rounded) until the recommended next workout. */
  nextRecommendedDaysFromNow: number;
  /** Per-muscle fatigue breakdown, sorted by fatigueScore descending. */
  muscleGroupFatigue: MuscleGroupFatigue[];
  /** Number of workout sessions included in the analysis window (14 days). */
  workoutsAnalyzed: number;
  /** ISO timestamp of when this report was generated. */
  generatedAt: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROGRESSION ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

export type ProgressStatus =
  | "IMPROVED"
  | "PLATEAU"
  | "REGRESSED"
  | "INSUFFICIENT_DATA";

export interface SetPerformance {
  setNumber: number;
  weight: number | null;
  reps: number | null;
  /** Epley e1RM: weight × (1 + reps/30) */
  e1rm: number | null;
  /**
   * RIR-adjusted e1RM. Uses (reps + rir) as the adjusted rep count in Epley.
   * Gives a truer strength estimate when not training to absolute failure.
   */
  rirAdjustedE1rm: number | null;
}

export interface ExercisePerformance {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  workoutId: string;
  workoutDate: string; // ISO
  sets: SetPerformance[];
  /** Best e1RM across all sets in this session */
  bestE1rm: number | null;
  /** Best RIR-adjusted e1RM across all sets */
  bestRirAdjustedE1rm: number | null;
  /** Σ(weight × reps) across all sets */
  volumeLoad: number;
  /** True if bestE1rm exceeds all previous sessions for this exercise */
  isPR: boolean;
}

export interface ExerciseProgression {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  /** Classification vs. previous session */
  status: ProgressStatus;
  currentBestE1rm: number | null;
  previousBestE1rm: number | null;
  /** (current − previous) / previous × 100, null if no comparison possible */
  e1rmChangePct: number | null;
  /** current volumeLoad / previous volumeLoad, null if no comparison */
  volumeChangeRatio: number | null;
  /** Consecutive sessions without ≥2.5% e1RM improvement */
  consecutivePlateaus: number;
  /** Chronological performance history */
  history: ExercisePerformance[];
  /** Human-readable action recommendation */
  recommendation: string;
  /** All-time best e1RM across every recorded session */
  allTimePR: number | null;
  /** Whether the latest session set a new all-time record */
  isCurrentWorkoutPR: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANALYTICS ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

export interface VolumeDataPoint {
  /** Human-readable period label, e.g. "W28" or "Jul" */
  label: string;
  /** ISO date string for the start of the period */
  date: string;
  /** Σ(weight × reps) for all sets in the period */
  volume: number;
  /** Number of workout sessions in the period */
  sessions: number;
}

export interface RecoveryDataPoint {
  /** "Jul 15" */
  label: string;
  /** ISO date (midnight) */
  date: string;
  recoveryScore: number;
  readinessScore: number;
  fatigueScore: number;
}

export interface ExerciseDataPoint {
  /** "Jul 15" */
  label: string;
  /** ISO workout date */
  date: string;
  workoutId: string;
  /** Epley e1RM for best set */
  e1rm: number | null;
  /** RIR-adjusted e1RM for best set */
  rirAdjustedE1rm: number | null;
  /** Σ(weight × reps) across all sets */
  volumeLoad: number;
  /** Weight of best set (kg) */
  bestWeight: number | null;
  /** Reps of best set */
  bestReps: number | null;
  setCount: number;
  /** True if this session set a new all-time PR */
  isPR: boolean;
}

export interface ExerciseFrequencyPoint {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  /** Short label for chart axis */
  label: string;
  sessions: number;
}

export interface ExerciseAnalytics {
  exercise: {
    id: string;
    name: string;
    muscleGroup: string;
    category: string;
    equipment: string;
    instructions: string | null;
  };
  /** Chronological performance history, one entry per logged session */
  history: ExerciseDataPoint[];
  /** Sessions that set a new e1RM PR, in chronological order */
  prHistory: Array<{
    date: string;
    label: string;
    e1rm: number;
    weight: number;
    reps: number;
  }>;
  /** All-time best RIR-adjusted e1RM */
  allTimePR: number | null;
  totalSessions: number;
  totalSets: number;
  totalVolume: number;
  avgVolumePerSession: number;
  /** Last known status from progression engine */
  status: ProgressStatus;
  recommendation: string;
  consecutivePlateaus: number;
}

export interface RecentPR {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  e1rm: number;
  weight: number;
  reps: number;
  date: string; // ISO
}

export interface ProgressionReport {
  /**
   * Composite strength score (0–100).
   * Based on e1RM relative to reference benchmarks for key exercises.
   * Falls back to volume-trend scoring if no benchmark exercises are logged.
   */
  strengthScore: number;
  /** Up to 5 most recent PR events */
  recentPRs: RecentPR[];
  /** Progression analysis per exercise (only exercises with ≥ 2 sessions) */
  exerciseProgressions: ExerciseProgression[];
  /** ISO timestamp */
  generatedAt: string;
}
