import { auth } from "@/lib/auth";
import {
  listWorkouts,
  createWorkout,
} from "@/lib/services/workout.service";
import { analyzeWorkoutForNotifications } from "@/lib/services/intelligence-hooks.service";
import { z } from "zod";

const setSchema = z.object({
  setNumber: z.number().int().min(1),
  weight: z.number().min(0).nullable().optional(),
  reps: z.number().int().min(0).nullable().optional(),
  tempo: z.string().max(20).nullable().optional(),
  rir: z.number().int().min(0).max(10).nullable().optional(),
  forcedReps: z.number().int().min(0).max(20).nullable().optional(),
  negatives: z.boolean().default(false),
  notes: z.string().max(500).nullable().optional(),
});

const exerciseSchema = z.object({
  exerciseId: z.string().min(1),
  orderIndex: z.number().int().min(0),
  notes: z.string().max(500).nullable().optional(),
  sets: z.array(setSchema).min(1),
});

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(200),
  notes: z.string().max(2000).nullable().optional(),
  startedAt: z.string().datetime(),
  exercises: z.array(exerciseSchema),
});

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") ?? "20")));

  const result = await listWorkouts(session.user.id, page, pageSize);
  return Response.json(result);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createWorkoutSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const workout = await createWorkout(session.user.id, parsed.data);

  // Non-blocking: analyze for PRs and plateaus, fire notifications
  void analyzeWorkoutForNotifications(session.user.id, workout.id).catch(() => null);

  return Response.json({ data: workout }, { status: 201 });
}
