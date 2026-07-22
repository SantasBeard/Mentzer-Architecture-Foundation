/**
 * Notification Service
 * ─────────────────────
 * Creates, fetches, and marks notifications for in-app delivery.
 * Triggered automatically by the progression and recovery engines.
 */

import { prisma } from "@/lib/prisma";
import { NotificationType } from "@prisma/client";
import { createLogger } from "@/lib/logger";

const log = createLogger("notification-service");

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationData = {
  exerciseId?: string;
  exerciseName?: string;
  e1rm?: number;
  recoveryScore?: number;
  muscleGroup?: string;
  sessions?: number;
  weeklyVolume?: number;
  workoutId?: string;
};

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  data?: NotificationData,
) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: data ?? undefined,
      },
    });
    log.info("Notification created", { userId, type, title });
    return notification;
  } catch (err) {
    log.error("Failed to create notification", err as Error);
    return null;
  }
}

// ─── Smart notification creators ─────────────────────────────────────────────

/** Fires when progression engine detects a new PR for any exercise */
export async function notifyPR(
  userId: string,
  exerciseName: string,
  exerciseId: string,
  e1rm: number,
) {
  // Check user opted in
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { notifyPR: true },
  });
  if (!user?.notifyPR) return null;

  // Prevent duplicate PR notifications for the same exercise in the same day
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const existing = await prisma.notification.findFirst({
    where: {
      userId,
      type: "PR_CELEBRATION",
      createdAt: { gte: today },
      data: { path: ["exerciseId"], equals: exerciseId },
    },
  });
  if (existing) return existing;

  return createNotification(
    userId,
    "PR_CELEBRATION",
    `🏆 New PR — ${exerciseName}`,
    `You hit ${e1rm.toFixed(1)} kg (RIR-adjusted e1RM) on ${exerciseName}. A new personal record!`,
    { exerciseId, exerciseName, e1rm },
  );
}

/** Fires when progression engine detects a sustained plateau */
export async function notifyPlateau(
  userId: string,
  exerciseName: string,
  exerciseId: string,
  sessions: number,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { notifyPlateau: true },
  });
  if (!user?.notifyPlateau) return null;

  // Only fire once per week per exercise to avoid noise
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const existing = await prisma.notification.findFirst({
    where: {
      userId,
      type: "PLATEAU_ALERT",
      createdAt: { gte: weekAgo },
      data: { path: ["exerciseId"], equals: exerciseId },
    },
  });
  if (existing) return existing;

  return createNotification(
    userId,
    "PLATEAU_ALERT",
    `📉 Plateau detected — ${exerciseName}`,
    `Your ${exerciseName} has been flat for ${sessions} sessions. Consider a deload week or changing the stimulus.`,
    { exerciseId, exerciseName, sessions },
  );
}

/** Fires when recovery score falls below threshold */
export async function notifyLowRecovery(
  userId: string,
  recoveryScore: number,
  mostFatiguedMuscle?: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { notifyRecovery: true },
  });
  if (!user?.notifyRecovery) return null;

  // At most one recovery reminder per day
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const existing = await prisma.notification.findFirst({
    where: { userId, type: "RECOVERY_REMINDER", createdAt: { gte: today } },
  });
  if (existing) return existing;

  const muscle = mostFatiguedMuscle
    ? ` Your ${mostFatiguedMuscle.toLowerCase()} muscle group needs the most rest.`
    : "";

  return createNotification(
    userId,
    "RECOVERY_REMINDER",
    `😴 Recovery low — ${recoveryScore}%`,
    `Your current recovery score is ${recoveryScore}%. Today is better suited for rest than training.${muscle}`,
    { recoveryScore, muscleGroup: mostFatiguedMuscle },
  );
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getNotifications(userId: string, limit = 20) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({
    where: { userId, read: false },
  });
}

export async function markAsRead(userId: string, notificationId: string) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { read: true },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}

export async function deleteNotification(userId: string, notificationId: string) {
  return prisma.notification.deleteMany({
    where: { id: notificationId, userId },
  });
}
