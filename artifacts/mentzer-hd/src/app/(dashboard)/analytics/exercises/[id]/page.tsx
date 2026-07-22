import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getExerciseAnalytics } from "@/lib/services/analytics.service";
import { ExerciseDetailClient } from "@/components/analytics/exercise-detail-client";

export const metadata: Metadata = { title: "Exercise Analytics" };

export default async function ExerciseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) notFound();

  const { id } = await params;
  const analytics = await getExerciseAnalytics(session.user.id, id);
  if (!analytics) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <ExerciseDetailClient analytics={analytics} />
    </div>
  );
}
