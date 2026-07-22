import { prisma } from "@/lib/prisma";
import type { MuscleGroup, ExerciseCategory } from "@prisma/client";

export interface ListExercisesOptions {
  query?: string;
  muscleGroup?: MuscleGroup;
  category?: ExerciseCategory;
  userId?: string;
}

/**
 * List exercises available to a user: all system exercises + their own custom ones.
 * Optionally filter by muscle group, category, or search query.
 */
export async function listExercises(options: ListExercisesOptions = {}) {
  const { query, muscleGroup, category, userId } = options;

  return prisma.exercise.findMany({
    where: {
      AND: [
        // Show system exercises OR the user's own custom exercises
        {
          OR: [
            { isSystem: true },
            ...(userId ? [{ userId }] : []),
          ],
        },
        muscleGroup ? { muscleGroup } : {},
        category ? { category } : {},
        query
          ? {
              name: {
                contains: query,
                mode: "insensitive" as const,
              },
            }
          : {},
      ],
    },
    orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
  });
}

export interface CreateCustomExerciseInput {
  name: string;
  category: ExerciseCategory;
  muscleGroup: MuscleGroup;
  equipment?: string;
  instructions?: string;
}

/**
 * Create a user-defined exercise (not a system exercise).
 */
export async function createCustomExercise(
  userId: string,
  input: CreateCustomExerciseInput,
) {
  return prisma.exercise.create({
    data: {
      name: input.name.trim(),
      category: input.category,
      muscleGroup: input.muscleGroup,
      equipment: (input.equipment as never) ?? "OTHER",
      instructions: input.instructions?.trim() ?? null,
      isSystem: false,
      userId,
    },
  });
}

/**
 * Get a single exercise by ID, verifying the user has access to it.
 */
export async function getExercise(id: string, userId?: string) {
  return prisma.exercise.findFirst({
    where: {
      id,
      OR: [{ isSystem: true }, ...(userId ? [{ userId }] : [])],
    },
  });
}
