import { auth } from "@/lib/auth";
import {
  listExercises,
  createCustomExercise,
} from "@/lib/services/exercise.service";
import { z } from "zod";
import type { MuscleGroup, ExerciseCategory } from "@prisma/client";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const muscleGroup = (searchParams.get("muscleGroup") as MuscleGroup) ?? undefined;
  const category = (searchParams.get("category") as ExerciseCategory) ?? undefined;

  const exercises = await listExercises({
    query,
    muscleGroup,
    category,
    userId: session.user.id,
  });

  return Response.json({ data: exercises });
}

const createSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.enum(["COMPOUND", "ISOLATION"]),
  muscleGroup: z.enum([
    "CHEST",
    "BACK",
    "SHOULDERS",
    "TRICEPS",
    "BICEPS",
    "FOREARMS",
    "LEGS",
    "GLUTES",
    "CALVES",
    "CORE",
  ]),
  equipment: z
    .enum([
      "BARBELL",
      "DUMBBELL",
      "CABLE",
      "MACHINE",
      "BODYWEIGHT",
      "KETTLEBELL",
      "BANDS",
      "OTHER",
    ])
    .optional(),
  instructions: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const exercise = await createCustomExercise(session.user.id, parsed.data);
  return Response.json({ data: exercise }, { status: 201 });
}
