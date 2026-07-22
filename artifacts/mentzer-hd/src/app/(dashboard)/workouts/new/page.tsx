import type { Metadata } from "next";
import { WorkoutBuilder } from "@/components/workouts/workout-builder";

export const metadata: Metadata = { title: "New Workout" };

export default function NewWorkoutPage() {
  return <WorkoutBuilder mode="create" />;
}
