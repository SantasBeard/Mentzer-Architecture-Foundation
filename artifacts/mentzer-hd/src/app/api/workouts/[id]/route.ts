import { auth } from "@/lib/auth";
import {
  getWorkout,
  updateWorkout,
  deleteWorkout,
} from "@/lib/services/workout.service";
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

const updateSchema = z.object({
  name: z.string().min(1).max(200),
  notes: z.string().max(2000).nullable().optional(),
  startedAt: z.string().datetime(),
  exercises: z.array(exerciseSchema),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const workout = await getWorkout(id, session.user.id);
  if (!workout) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ data: workout });
}

export async function PATCH(request: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const workout = await updateWorkout(id, session.user.id, parsed.data);
  if (!workout) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ data: workout });
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const deleted = await deleteWorkout(id, session.user.id);
  if (!deleted) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ message: "Deleted" });
}
