// ─── Domain Types ─────────────────────────────────────────────────────────────
// Shared TypeScript types for Mentzer HD Tracker

export type Role = "USER" | "ADMIN";
export type Plan = "FREE" | "PRO" | "ELITE";

export interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: Role;
  plan: Plan;
  createdAt: Date;
}

// ─── Exercise Database ─────────────────────────────────────────────────────────

export type ExerciseCategory = "COMPOUND" | "ISOLATION";

export type MuscleGroup =
  | "CHEST"
  | "BACK"
  | "SHOULDERS"
  | "TRICEPS"
  | "BICEPS"
  | "FOREARMS"
  | "LEGS"
  | "GLUTES"
  | "CALVES"
  | "CORE";

export type Equipment =
  | "BARBELL"
  | "DUMBBELL"
  | "CABLE"
  | "MACHINE"
  | "BODYWEIGHT"
  | "KETTLEBELL"
  | "BANDS"
  | "OTHER";

export interface ExerciseData {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  instructions: string | null;
  isSystem: boolean;
  userId: string | null;
}

// ─── Workout Domain ───────────────────────────────────────────────────────────

export interface WorkoutSetData {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  tempo: string | null;
  rir: number | null;
  forcedReps: number | null;
  negatives: boolean;
  notes: string | null;
}

export interface WorkoutExerciseData {
  id: string;
  exerciseId: string;
  orderIndex: number;
  notes: string | null;
  exercise: ExerciseData;
  sets: WorkoutSetData[];
}

export interface WorkoutSessionData {
  id: string;
  name: string;
  notes: string | null;
  startedAt: string; // ISO string from API
  completedAt: string | null;
  duration: number | null;
  exercises: WorkoutExerciseData[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSummary {
  id: string;
  name: string;
  notes: string | null;
  startedAt: string;
  completedAt: string | null;
  duration: number | null;
  exerciseCount: number;
  setCount: number;
  totalVolume: number; // kg × reps
  createdAt: string;
  updatedAt: string;
}

// ─── Workout Program (future sprint) ──────────────────────────────────────────

export interface WorkoutProgram {
  id: string;
  name: string;
  description?: string;
  weeks: number;
  daysPerWeek: number;
  userId: string;
  createdAt: Date;
}

// ─── UI Types ─────────────────────────────────────────────────────────────────

export type Theme = "light" | "dark" | "system";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  requiresPro?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ─── Workout Stats ────────────────────────────────────────────────────────────

export interface WorkoutStats {
  totalWorkouts: number;
  workoutsThisWeek: number;
  totalVolume: number;
  lastWorkoutAt: string | null;
}
