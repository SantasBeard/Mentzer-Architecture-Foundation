import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getWorkout } from "@/lib/services/workout.service";
import { WorkoutBuilder } from "@/components/workouts/workout-builder";

export const metadata: Metadata = { title: "Edit Workout" };

type PageProps = { params: Promise<{ id: string }> };

export default async function EditWorkoutPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) return notFound();

  const { id } = await params;
  const workout = await getWorkout(id, session.user.id);
  if (!workout) return notFound();

  return (
    <WorkoutBuilder
      mode="edit"
      workoutId={id}
      initialData={workout as Parameters<typeof WorkoutBuilder>[0]["initialData"]}
    />
  );
}
