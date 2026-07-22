import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { listWorkouts } from "@/lib/services/workout.service";
import { WorkoutsClientList } from "@/components/workouts/workouts-client-list";
import { Plus } from "lucide-react";

export const metadata: Metadata = { title: "Workouts" };

export default async function WorkoutsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const { data: workouts, total } = await listWorkouts(userId, 1, 30);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Workouts
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {total === 0
              ? "No workouts logged yet."
              : `${total} workout${total !== 1 ? "s" : ""} logged.`}
          </p>
        </div>
        <Link
          href="/workouts/new"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Workout
        </Link>
      </div>

      {/* List */}
      <WorkoutsClientList initialWorkouts={workouts} />
    </div>
  );
}
