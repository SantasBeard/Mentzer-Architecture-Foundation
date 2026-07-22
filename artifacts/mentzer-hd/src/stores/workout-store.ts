"use client";

import { create } from "zustand";
import type { WorkoutSummary } from "@/types";

interface WorkoutStore {
  // Cached list for the workouts page
  workouts: WorkoutSummary[];
  total: number;
  isLoading: boolean;
  hasFetched: boolean;

  // Actions
  setWorkouts: (workouts: WorkoutSummary[], total: number) => void;
  setLoading: (loading: boolean) => void;
  // Optimistic add (prepend newest workout before server confirms)
  optimisticAdd: (workout: WorkoutSummary) => void;
  // Optimistic remove (instant UI feedback on delete)
  optimisticRemove: (id: string) => void;
  // Rollback on API error
  rollbackAdd: (id: string) => void;
  rollbackRemove: (workout: WorkoutSummary) => void;
  // Replace an optimistic entry with the real server response
  confirmAdd: (tempId: string, real: WorkoutSummary) => void;
}

export const useWorkoutStore = create<WorkoutStore>((set) => ({
  workouts: [],
  total: 0,
  isLoading: false,
  hasFetched: false,

  setWorkouts: (workouts, total) =>
    set({ workouts, total, isLoading: false, hasFetched: true }),

  setLoading: (loading) => set({ isLoading: loading }),

  optimisticAdd: (workout) =>
    set((state) => ({
      workouts: [workout, ...state.workouts],
      total: state.total + 1,
    })),

  optimisticRemove: (id) =>
    set((state) => ({
      workouts: state.workouts.filter((w) => w.id !== id),
      total: Math.max(0, state.total - 1),
    })),

  rollbackAdd: (id) =>
    set((state) => ({
      workouts: state.workouts.filter((w) => w.id !== id),
      total: Math.max(0, state.total - 1),
    })),

  rollbackRemove: (workout) =>
    set((state) => ({
      workouts: [workout, ...state.workouts].sort(
        (a, b) =>
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
      ),
      total: state.total + 1,
    })),

  confirmAdd: (tempId, real) =>
    set((state) => ({
      workouts: state.workouts.map((w) => (w.id === tempId ? real : w)),
    })),
}));
