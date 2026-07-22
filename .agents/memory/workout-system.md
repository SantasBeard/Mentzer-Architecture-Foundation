---
name: Workout system architecture
description: Full workout CRUD — models, services, API routes, frontend builder
---

## DB Models (prisma/schema.prisma)
Exercise → WorkoutExercise ← WorkoutSession
WorkoutExercise → WorkoutSet

## Services
- `src/lib/services/exercise.service.ts` — listExercises, createCustomExercise, getExercise
- `src/lib/services/workout.service.ts` — listWorkouts, getWorkout, createWorkout, updateWorkout, deleteWorkout, getWorkoutStats

## API Routes
- GET/POST `/api/exercises`
- GET/POST `/api/workouts`
- GET/PATCH/DELETE `/api/workouts/[id]`

## Update strategy
`updateWorkout` deletes all WorkoutExercise rows then recreates them (no diffing). Sets cascade-delete from DB.

## Form types
Defined in `src/types/workout-form.ts` (WorkoutFormValues, setSchema, workoutFormSchema, DEFAULT_SET).
Both set-row.tsx and exercise-block.tsx import from there — no circular deps.

## Frontend
- WorkoutBuilder: FormProvider + nested useFieldArray (exercises → sets)
- ExerciseSelector: Dialog with react-query cached exercise list (staleTime 5min)
- SetRow: primary fields visible, extra fields (forcedReps, negatives, note) in collapsible row
- WorkoutsClientList: optimistic delete with rollback

## Seed
49 system exercises across Chest/Back/Shoulders/Triceps/Biceps/Legs/Glutes/Calves/Core/Forearms.
Run: `cd artifacts/mentzer-hd && npx tsx prisma/seed.ts`

**Why:** The seed sets isSystem=true; deleteMany({ where: { isSystem: true } }) before re-creating allows safe re-seeding.
