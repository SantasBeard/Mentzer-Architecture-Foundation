import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getLoggedExercises } from "@/lib/services/analytics.service";
import { ExerciseListClient } from "@/components/analytics/exercise-list-client";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Exercise Analytics" };

export default async function ExercisesPage() {
  const session = await auth();
  const userId = session?.user?.id;

  const exercises = userId ? await getLoggedExercises(userId) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/analytics"
          className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Analytics
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Exercises
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {exercises.length > 0
                ? `${exercises.length} exercise${exercises.length !== 1 ? "s" : ""} tracked across your training history`
                : "Log workouts to see your exercise analytics here"}
            </p>
          </div>
        </div>
      </div>

      <ExerciseListClient exercises={exercises} />
    </div>
  );
}
