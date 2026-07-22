import { PrismaClient, ExerciseCategory, MuscleGroup, Equipment } from "@prisma/client";

const prisma = new PrismaClient();

const EXERCISES: Array<{
  name: string;
  category: ExerciseCategory;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  instructions?: string;
}> = [
  // ─── CHEST ───────────────────────────────────────────────────────────────────
  {
    name: "Barbell Bench Press",
    category: "COMPOUND",
    muscleGroup: "CHEST",
    equipment: "BARBELL",
    instructions:
      "Lie flat on a bench. Grip the bar slightly wider than shoulder-width. Lower to chest under control (4 seconds), pause briefly, then press explosively. Lower the weight — the eccentric is as important as the concentric.",
  },
  {
    name: "Incline Barbell Bench Press",
    category: "COMPOUND",
    muscleGroup: "CHEST",
    equipment: "BARBELL",
    instructions:
      "Set bench to 30-45°. Targets the upper chest fibers. Use same controlled tempo as flat bench press.",
  },
  {
    name: "Decline Barbell Bench Press",
    category: "COMPOUND",
    muscleGroup: "CHEST",
    equipment: "BARBELL",
    instructions:
      "Set bench to -15 to -30°. Emphasizes lower chest. Keep feet secured under the pad.",
  },
  {
    name: "Dumbbell Bench Press",
    category: "COMPOUND",
    muscleGroup: "CHEST",
    equipment: "DUMBBELL",
    instructions:
      "Allows a greater range of motion than barbell. Lower the dumbbells to the sides of your chest and press upward.",
  },
  {
    name: "Incline Dumbbell Press",
    category: "COMPOUND",
    muscleGroup: "CHEST",
    equipment: "DUMBBELL",
    instructions:
      "Set bench to 30-45°. Excellent upper chest developer. Full stretch at the bottom.",
  },
  {
    name: "Cable Chest Fly",
    category: "ISOLATION",
    muscleGroup: "CHEST",
    equipment: "CABLE",
    instructions:
      "Set cables to chest height. Arms slightly bent, sweep the handles together in front of you in an arc. Squeeze hard at the peak contraction.",
  },
  {
    name: "Weighted Dips",
    category: "COMPOUND",
    muscleGroup: "CHEST",
    equipment: "BODYWEIGHT",
    instructions:
      "Lean forward slightly to emphasize the chest. Lower under control until you feel a deep stretch, then press up. Add weight via dip belt for progression.",
  },
  {
    name: "Pec Deck / Machine Fly",
    category: "ISOLATION",
    muscleGroup: "CHEST",
    equipment: "MACHINE",
    instructions:
      "Keep arms slightly bent. Move the pads together with a squeezing motion, hold at peak contraction for 2 seconds.",
  },

  // ─── BACK ─────────────────────────────────────────────────────────────────────
  {
    name: "Conventional Deadlift",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "BARBELL",
    instructions:
      "The king of back exercises. Hip-width stance, bar over mid-foot, neutral spine. Drive through the floor and pull the bar up your shins. Lower under control.",
  },
  {
    name: "Barbell Row",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "BARBELL",
    instructions:
      "Hinge at hips, torso roughly parallel to floor. Pull bar to lower abdomen, squeeze shoulder blades together. Lower slowly.",
  },
  {
    name: "Pull-Up",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "BODYWEIGHT",
    instructions:
      "Dead hang at the bottom, pull chin over bar. Focus on driving elbows down and back. Add weight once bodyweight becomes easy.",
  },
  {
    name: "Lat Pulldown",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "CABLE",
    instructions:
      "Pull the bar to your upper chest, driving elbows down and back. Lean back slightly. Stretch fully at the top of each rep.",
  },
  {
    name: "Seated Cable Row",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "CABLE",
    instructions:
      "Sit tall, pull the handle to your lower abdomen. Squeeze shoulder blades at the end. Control the return to full arm extension.",
  },
  {
    name: "T-Bar Row",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "BARBELL",
    instructions:
      "Straddle the bar, hinge at hips. Pull the bar up toward your lower chest. One of the heaviest back exercises available.",
  },
  {
    name: "Single-Arm Dumbbell Row",
    category: "COMPOUND",
    muscleGroup: "BACK",
    equipment: "DUMBBELL",
    instructions:
      "Support yourself on a bench. Pull dumbbell up and back, leading with the elbow. Full stretch at the bottom.",
  },
  {
    name: "Straight-Arm Pulldown",
    category: "ISOLATION",
    muscleGroup: "BACK",
    equipment: "CABLE",
    instructions:
      "Stand facing a high cable. Arms nearly straight, pull the bar down to your thighs in an arc. Excellent lat isolation.",
  },

  // ─── SHOULDERS ────────────────────────────────────────────────────────────────
  {
    name: "Barbell Overhead Press",
    category: "COMPOUND",
    muscleGroup: "SHOULDERS",
    equipment: "BARBELL",
    instructions:
      "Standing or seated. Press the bar from shoulder height to full lockout overhead. Control the descent — 4 seconds down.",
  },
  {
    name: "Dumbbell Overhead Press",
    category: "COMPOUND",
    muscleGroup: "SHOULDERS",
    equipment: "DUMBBELL",
    instructions:
      "Seated, press from shoulder height to full lockout. Allows slightly greater range of motion than barbell.",
  },
  {
    name: "Dumbbell Lateral Raise",
    category: "ISOLATION",
    muscleGroup: "SHOULDERS",
    equipment: "DUMBBELL",
    instructions:
      "Slight bend in elbows, raise to shoulder height leading with your pinkies. Pause at the top. Lower slowly.",
  },
  {
    name: "Cable Lateral Raise",
    category: "ISOLATION",
    muscleGroup: "SHOULDERS",
    equipment: "CABLE",
    instructions:
      "Cable provides constant tension throughout the range. Cross-body cable with the low pulley. Excellent medial delt isolation.",
  },
  {
    name: "Rear Delt Fly",
    category: "ISOLATION",
    muscleGroup: "SHOULDERS",
    equipment: "DUMBBELL",
    instructions:
      "Bent over or on incline bench face-down. Arms slightly bent, raise to shoulder level pinching shoulder blades.",
  },
  {
    name: "Machine Shoulder Press",
    category: "COMPOUND",
    muscleGroup: "SHOULDERS",
    equipment: "MACHINE",
    instructions:
      "Allows focus on shoulder muscles without needing stabilizers. Good for high-intensity techniques.",
  },

  // ─── TRICEPS ──────────────────────────────────────────────────────────────────
  {
    name: "Close-Grip Bench Press",
    category: "COMPOUND",
    muscleGroup: "TRICEPS",
    equipment: "BARBELL",
    instructions:
      "Grip 8-12\" apart. Elbows close to body. Lower to lower chest and press. Primary tricep mass-builder.",
  },
  {
    name: "Tricep Pushdown",
    category: "ISOLATION",
    muscleGroup: "TRICEPS",
    equipment: "CABLE",
    instructions:
      "Keep elbows pinned to your sides. Push the bar down to full extension, squeeze hard. Control the return.",
  },
  {
    name: "Overhead Tricep Extension",
    category: "ISOLATION",
    muscleGroup: "TRICEPS",
    equipment: "CABLE",
    instructions:
      "Arms overhead, elbows pointing forward. Lower the handle behind your head, then extend fully. Works the long head preferentially.",
  },
  {
    name: "Skull Crushers",
    category: "ISOLATION",
    muscleGroup: "TRICEPS",
    equipment: "BARBELL",
    instructions:
      "Lying on bench. Lower bar to forehead with 4-second count. Press back up. Keep upper arms perpendicular to the floor.",
  },
  {
    name: "Dumbbell Overhead Tricep Extension",
    category: "ISOLATION",
    muscleGroup: "TRICEPS",
    equipment: "DUMBBELL",
    instructions:
      "Hold one dumbbell overhead with both hands. Lower behind head, extend back up. Great long-head stretch.",
  },

  // ─── BICEPS ───────────────────────────────────────────────────────────────────
  {
    name: "Barbell Curl",
    category: "ISOLATION",
    muscleGroup: "BICEPS",
    equipment: "BARBELL",
    instructions:
      "Standing, EZ-bar or straight bar. Elbows close to torso. Curl through full range, squeeze at the top. Lower slowly.",
  },
  {
    name: "Dumbbell Curl",
    category: "ISOLATION",
    muscleGroup: "BICEPS",
    equipment: "DUMBBELL",
    instructions:
      "Alternate arms or both together. Supinate wrist as you curl for full bicep activation.",
  },
  {
    name: "Incline Dumbbell Curl",
    category: "ISOLATION",
    muscleGroup: "BICEPS",
    equipment: "DUMBBELL",
    instructions:
      "Incline bench at 45-60°. Arms hang back, curl from a stretched position. Excellent long-head emphasis.",
  },
  {
    name: "Hammer Curl",
    category: "ISOLATION",
    muscleGroup: "BICEPS",
    equipment: "DUMBBELL",
    instructions:
      "Neutral grip (palms facing each other). Targets brachialis and brachioradialis in addition to biceps.",
  },
  {
    name: "Cable Curl",
    category: "ISOLATION",
    muscleGroup: "BICEPS",
    equipment: "CABLE",
    instructions:
      "Low pulley. Constant tension throughout the range. Excellent for peak contraction.",
  },
  {
    name: "Preacher Curl",
    category: "ISOLATION",
    muscleGroup: "BICEPS",
    equipment: "MACHINE",
    instructions:
      "Arm rests on the preacher pad. Eliminates cheating. Full extension at the bottom for a deep stretch.",
  },

  // ─── LEGS ─────────────────────────────────────────────────────────────────────
  {
    name: "Barbell Back Squat",
    category: "COMPOUND",
    muscleGroup: "LEGS",
    equipment: "BARBELL",
    instructions:
      "Bar on upper traps, feet shoulder-width. Squat to parallel or below. Drive knees out, chest up. 4-second descent.",
  },
  {
    name: "Leg Press",
    category: "COMPOUND",
    muscleGroup: "LEGS",
    equipment: "MACHINE",
    instructions:
      "Feet shoulder-width on platform. Lower until knees near chest, press through heels. Do NOT lock out knees at the top. Heavy loading possible.",
  },
  {
    name: "Romanian Deadlift",
    category: "COMPOUND",
    muscleGroup: "LEGS",
    equipment: "BARBELL",
    instructions:
      "Bar close to legs, hinge at hips, slight knee bend. Lower until you feel deep hamstring stretch. Drive hips forward to stand.",
  },
  {
    name: "Leg Extension",
    category: "ISOLATION",
    muscleGroup: "LEGS",
    equipment: "MACHINE",
    instructions:
      "Extend to full lockout, hold 2 seconds. Lower under full control. Pure quad isolation.",
  },
  {
    name: "Leg Curl",
    category: "ISOLATION",
    muscleGroup: "LEGS",
    equipment: "MACHINE",
    instructions:
      "Seated or lying. Curl through full range, hold at peak contraction. Lower slowly for maximum hamstring stimulus.",
  },
  {
    name: "Hack Squat",
    category: "COMPOUND",
    muscleGroup: "LEGS",
    equipment: "MACHINE",
    instructions:
      "Feet shoulder-width on platform. Deep squat, chest against pad. Heavy loads possible. Great quad builder.",
  },
  {
    name: "Walking Lunges",
    category: "COMPOUND",
    muscleGroup: "LEGS",
    equipment: "DUMBBELL",
    instructions:
      "Step forward, lower back knee toward floor. Drive through front heel to step to the next rep. Keep torso upright.",
  },

  // ─── GLUTES ───────────────────────────────────────────────────────────────────
  {
    name: "Hip Thrust",
    category: "COMPOUND",
    muscleGroup: "GLUTES",
    equipment: "BARBELL",
    instructions:
      "Upper back on bench, bar across hips. Drive hips up to full extension. Squeeze glutes hard at the top. Lower under control.",
  },
  {
    name: "Cable Pull-Through",
    category: "ISOLATION",
    muscleGroup: "GLUTES",
    equipment: "CABLE",
    instructions:
      "Low cable between legs. Hinge forward with straight back, then drive hips forward. Excellent glute isolation.",
  },

  // ─── CALVES ───────────────────────────────────────────────────────────────────
  {
    name: "Standing Calf Raise",
    category: "ISOLATION",
    muscleGroup: "CALVES",
    equipment: "MACHINE",
    instructions:
      "Full range of motion — deep stretch at the bottom, full contraction at the top. Pause 2 seconds at peak. Very slow tempo.",
  },
  {
    name: "Seated Calf Raise",
    category: "ISOLATION",
    muscleGroup: "CALVES",
    equipment: "MACHINE",
    instructions:
      "Targets soleus (beneath the gastrocnemius). Full stretch and contraction.",
  },

  // ─── CORE ─────────────────────────────────────────────────────────────────────
  {
    name: "Cable Crunch",
    category: "ISOLATION",
    muscleGroup: "CORE",
    equipment: "CABLE",
    instructions:
      "Kneel facing a high cable. Crunch your elbows toward your knees, rounding the spine. Hold contraction. Return slowly.",
  },
  {
    name: "Hanging Leg Raise",
    category: "ISOLATION",
    muscleGroup: "CORE",
    equipment: "BODYWEIGHT",
    instructions:
      "Hang from a bar. Raise legs to parallel or above, controlling the movement. Avoid swinging.",
  },
  {
    name: "Ab Wheel Rollout",
    category: "COMPOUND",
    muscleGroup: "CORE",
    equipment: "OTHER",
    instructions:
      "Kneel, roll out until nearly flat, then contract abs to pull back. Outstanding core strength builder.",
  },

  // ─── FOREARMS ─────────────────────────────────────────────────────────────────
  {
    name: "Barbell Wrist Curl",
    category: "ISOLATION",
    muscleGroup: "FOREARMS",
    equipment: "BARBELL",
    instructions:
      "Forearms on bench, wrists off the edge. Curl wrists upward, full range of motion.",
  },
  {
    name: "Reverse Barbell Curl",
    category: "ISOLATION",
    muscleGroup: "FOREARMS",
    equipment: "BARBELL",
    instructions:
      "Overhand grip. Curl bar up while keeping elbows at sides. Targets brachioradialis and forearm extensors.",
  },
];

async function main() {
  console.log("🌱  Seeding exercise database...");

  // Delete existing system exercises to allow re-seeding
  await prisma.exercise.deleteMany({ where: { isSystem: true } });

  const created = await prisma.exercise.createMany({
    data: EXERCISES.map((e) => ({ ...e, isSystem: true })),
  });

  console.log(`✅  Created ${created.count} system exercises.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
