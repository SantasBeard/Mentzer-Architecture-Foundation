"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dumbbell, Plus } from "lucide-react";
import { WorkoutCard, WorkoutCardSkeleton } from "./workout-card";
import type { WorkoutSummary } from "@/types";

interface WorkoutsClientListProps {
  initialWorkouts: WorkoutSummary[];
}

export function WorkoutsClientList({ initialWorkouts }: WorkoutsClientListProps) {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<WorkoutSummary[]>(initialWorkouts);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    const snapshot = workouts.find((w) => w.id === id);
    if (!snapshot) return;

    // Optimistic remove
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    setDeletingId(id);

    try {
      const res = await fetch(`/api/workouts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Workout deleted");
      router.refresh(); // Revalidate server state (header count etc.)
    } catch {
      // Rollback
      setWorkouts((prev) =>
        [snapshot, ...prev].sort(
          (a, b) =>
            new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
        ),
      );
      toast.error("Failed to delete workout. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Dumbbell className="h-7 w-7 text-muted-foreground" />
        </div>
        <h3 className="text-base font-semibold text-foreground">
          No workouts yet
        </h3>
        <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
          Log your first Heavy Duty session to see your workout history here.
        </p>
        <Link
          href="/workouts/new"
          className="mt-6 flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Start your first workout
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {workouts.map((workout) =>
        deletingId === workout.id ? (
          <WorkoutCardSkeleton key={workout.id} />
        ) : (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onDelete={handleDelete}
          />
        ),
      )}
    </div>
  );
}
