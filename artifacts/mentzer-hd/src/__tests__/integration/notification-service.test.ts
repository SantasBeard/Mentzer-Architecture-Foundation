/**
 * Notification Service — Integration Tests
 * Tests smart notification creators (notifyPR, notifyPlateau, notifyLowRecovery)
 * and CRUD helpers (getNotifications, markAllAsRead, deleteNotification).
 * Prisma and logger are mocked throughout.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeUser, makeNotification } from "@/__tests__/fixtures";

// ── Mocks ─────────────────────────────────────────────────────────────────────
const prismaMock = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  notification: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/logger", () => ({
  createLogger: () => ({ info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }),
}));

import {
  notifyPR,
  notifyPlateau,
  notifyLowRecovery,
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  deleteNotification,
} from "@/lib/services/notification.service";

const USER_ID = "user-test-01";

describe("notifyPR", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates a PR_CELEBRATION notification when user has opted in", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPR: true }));
    prismaMock.notification.findFirst.mockResolvedValue(null); // no duplicate today
    prismaMock.notification.create.mockResolvedValue(makeNotification());

    const result = await notifyPR(USER_ID, "Bench Press", "ex-1", 133.3);

    expect(prismaMock.notification.create).toHaveBeenCalledOnce();
    const call = prismaMock.notification.create.mock.calls[0][0];
    expect(call.data.type).toBe("PR_CELEBRATION");
    expect(call.data.userId).toBe(USER_ID);
    expect(result).not.toBeNull();
  });

  it("returns null and skips creation when notifyPR preference is false", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPR: false }));

    const result = await notifyPR(USER_ID, "Bench Press", "ex-1", 133.3);

    expect(prismaMock.notification.create).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("deduplicates: returns existing notification if one was already created today", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPR: true }));
    const existing = makeNotification();
    prismaMock.notification.findFirst.mockResolvedValue(existing);

    const result = await notifyPR(USER_ID, "Bench Press", "ex-1", 133.3);

    expect(prismaMock.notification.create).not.toHaveBeenCalled();
    expect(result).toBe(existing);
  });

  it("includes exercise metadata in notification data", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPR: true }));
    prismaMock.notification.findFirst.mockResolvedValue(null);
    prismaMock.notification.create.mockResolvedValue(makeNotification());

    await notifyPR(USER_ID, "Deadlift", "ex-deadlift", 200.0);

    const call = prismaMock.notification.create.mock.calls[0][0];
    expect(call.data.data).toMatchObject({ exerciseId: "ex-deadlift", exerciseName: "Deadlift", e1rm: 200.0 });
  });
});

describe("notifyPlateau", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates a PLATEAU_ALERT notification when opted in", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPlateau: true }));
    prismaMock.notification.findFirst.mockResolvedValue(null);
    prismaMock.notification.create.mockResolvedValue(makeNotification({ type: "PLATEAU_ALERT" }));

    await notifyPlateau(USER_ID, "Squat", "ex-squat", 4);

    const call = prismaMock.notification.create.mock.calls[0][0];
    expect(call.data.type).toBe("PLATEAU_ALERT");
  });

  it("skips when notifyPlateau preference is false", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPlateau: false }));
    const result = await notifyPlateau(USER_ID, "Squat", "ex-squat", 4);
    expect(prismaMock.notification.create).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("deduplicates within the same week", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyPlateau: true }));
    prismaMock.notification.findFirst.mockResolvedValue(makeNotification({ type: "PLATEAU_ALERT" }));

    await notifyPlateau(USER_ID, "Squat", "ex-squat", 4);

    expect(prismaMock.notification.create).not.toHaveBeenCalled();
  });
});

describe("notifyLowRecovery", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates a RECOVERY_REMINDER when opted in", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyRecovery: true }));
    prismaMock.notification.findFirst.mockResolvedValue(null);
    prismaMock.notification.create.mockResolvedValue(makeNotification({ type: "RECOVERY_REMINDER" }));

    await notifyLowRecovery(USER_ID, 45, "LEGS");

    const call = prismaMock.notification.create.mock.calls[0][0];
    expect(call.data.type).toBe("RECOVERY_REMINDER");
  });

  it("skips when notifyRecovery preference is false", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyRecovery: false }));
    const result = await notifyLowRecovery(USER_ID, 45);
    expect(result).toBeNull();
  });

  it("deduplicates within the same day", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyRecovery: true }));
    prismaMock.notification.findFirst.mockResolvedValue(makeNotification({ type: "RECOVERY_REMINDER" }));

    await notifyLowRecovery(USER_ID, 30);
    expect(prismaMock.notification.create).not.toHaveBeenCalled();
  });

  it("includes recovery score and muscle group in notification data", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ notifyRecovery: true }));
    prismaMock.notification.findFirst.mockResolvedValue(null);
    prismaMock.notification.create.mockResolvedValue(makeNotification());

    await notifyLowRecovery(USER_ID, 38, "BACK");

    const call = prismaMock.notification.create.mock.calls[0][0];
    expect(call.data.data).toMatchObject({ recoveryScore: 38, muscleGroup: "BACK" });
  });
});

describe("getNotifications", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns notifications for the user ordered by date desc", async () => {
    const notifs = [makeNotification(), makeNotification({ id: "notif-02" })];
    prismaMock.notification.findMany.mockResolvedValue(notifs);

    const result = await getNotifications(USER_ID);

    expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: USER_ID } }),
    );
    expect(result).toHaveLength(2);
  });

  it("respects the limit parameter", async () => {
    prismaMock.notification.findMany.mockResolvedValue([]);
    await getNotifications(USER_ID, 5);

    expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 5 }),
    );
  });
});

describe("getUnreadCount", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the count of unread notifications", async () => {
    prismaMock.notification.count.mockResolvedValue(3);
    const count = await getUnreadCount(USER_ID);
    expect(count).toBe(3);
    expect(prismaMock.notification.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: USER_ID, read: false } }),
    );
  });
});

describe("markAllAsRead", () => {
  beforeEach(() => vi.clearAllMocks());

  it("marks all unread notifications as read for the user", async () => {
    prismaMock.notification.updateMany.mockResolvedValue({ count: 3 });
    await markAllAsRead(USER_ID);
    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: USER_ID, read: false },
        data: { read: true },
      }),
    );
  });
});

describe("deleteNotification", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deletes a notification by id, scoped to the user", async () => {
    prismaMock.notification.deleteMany.mockResolvedValue({ count: 1 });
    await deleteNotification(USER_ID, "notif-01");
    expect(prismaMock.notification.deleteMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "notif-01", userId: USER_ID },
      }),
    );
  });
});
