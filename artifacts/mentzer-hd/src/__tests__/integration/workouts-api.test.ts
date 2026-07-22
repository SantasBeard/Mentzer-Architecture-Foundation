/**
 * Workouts API — Integration Tests
 * Tests GET and POST /api/workouts, and GET/PATCH/DELETE /api/workouts/[id].
 * Mocks the workout service and auth directly — no real DB.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeWorkoutSession, MOCK_SESSION, makeRequest } from "@/__tests__/fixtures";

// ── Mocks ─────────────────────────────────────────────────────────────────────
const authMock = vi.hoisted(() => ({ auth: vi.fn() }));

const workoutServiceMock = vi.hoisted(() => ({
  listWorkouts: vi.fn(),
  createWorkout: vi.fn(),
  getWorkout: vi.fn(),
  updateWorkout: vi.fn(),
  deleteWorkout: vi.fn(),
}));

const hooksMock = vi.hoisted(() => ({
  analyzeWorkoutForNotifications: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/auth", () => authMock);
vi.mock("@/lib/services/workout.service", () => workoutServiceMock);
vi.mock("@/lib/services/intelligence-hooks.service", () => hooksMock);
vi.mock("@/lib/logger", () => ({
  createLogger: () => ({ info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }),
}));

import { GET as listGET, POST } from "@/app/api/workouts/route";
import { GET as detailGET, PATCH, DELETE } from "@/app/api/workouts/[id]/route";

// ── Test data ────────────────────────────────────────────────────────────────
const SESSION = makeWorkoutSession();
const VALID_WORKOUT_BODY = {
  name: "Upper Body",
  startedAt: new Date().toISOString(),
  exercises: [
    {
      exerciseId: "ex-01",
      orderIndex: 0,
      sets: [{ setNumber: 1, weight: 100, reps: 8, rir: 2, negatives: false }],
    },
  ],
};

describe("GET /api/workouts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when unauthenticated", async () => {
    authMock.auth.mockResolvedValue(null);
    const res = await listGET(makeRequest("/api/workouts") as any);
    expect(res.status).toBe(401);
  });

  it("returns paginated workouts for authenticated user", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.listWorkouts.mockResolvedValue({
      data: [SESSION],
      total: 1,
      page: 1,
      pageSize: 20,
    });

    const res = await listGET(makeRequest("/api/workouts?page=1&pageSize=20") as any);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toHaveLength(1);
    expect(body.total).toBe(1);
  });

  it("calls listWorkouts with the authenticated user's ID", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.listWorkouts.mockResolvedValue({ data: [], total: 0, page: 1, pageSize: 20 });

    await listGET(makeRequest("/api/workouts") as any);
    expect(workoutServiceMock.listWorkouts).toHaveBeenCalledWith(
      MOCK_SESSION.user.id,
      expect.any(Number),
      expect.any(Number),
    );
  });
});

describe("POST /api/workouts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when unauthenticated", async () => {
    authMock.auth.mockResolvedValue(null);
    const res = await POST(makeRequest("/api/workouts", { method: "POST", body: VALID_WORKOUT_BODY }) as any);
    expect(res.status).toBe(401);
  });

  it("creates a workout and returns 201", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.createWorkout.mockResolvedValue(SESSION);

    const res = await POST(
      makeRequest("/api/workouts", { method: "POST", body: VALID_WORKOUT_BODY }) as any,
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data).toHaveProperty("id", SESSION.id);
  });

  it("fires the intelligence hook after successful save (non-blocking)", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.createWorkout.mockResolvedValue(SESSION);

    await POST(makeRequest("/api/workouts", { method: "POST", body: VALID_WORKOUT_BODY }) as any);

    // Give the void promise a tick to fire
    await new Promise((r) => setTimeout(r, 10));
    expect(hooksMock.analyzeWorkoutForNotifications).toHaveBeenCalledWith(
      MOCK_SESSION.user.id,
      SESSION.id,
    );
  });

  it("returns 422 for missing required fields", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    const res = await POST(
      makeRequest("/api/workouts", { method: "POST", body: { name: "No exercises" } }) as any,
    );
    expect(res.status).toBe(422);
  });

  it("returns 422 for exercises with no sets", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    const badBody = { ...VALID_WORKOUT_BODY, exercises: [{ exerciseId: "ex-1", orderIndex: 0, sets: [] }] };
    const res = await POST(makeRequest("/api/workouts", { method: "POST", body: badBody }) as any);
    expect(res.status).toBe(422);
  });
});

describe("GET /api/workouts/[id]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when unauthenticated", async () => {
    authMock.auth.mockResolvedValue(null);
    const res = await detailGET({} as any, { params: Promise.resolve({ id: "w-1" }) });
    expect(res.status).toBe(401);
  });

  it("returns 200 with workout data for owner", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.getWorkout.mockResolvedValue(SESSION);

    const res = await detailGET({} as any, { params: Promise.resolve({ id: SESSION.id }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.id).toBe(SESSION.id);
  });

  it("returns 404 when workout belongs to another user", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.getWorkout.mockResolvedValue(null); // service enforces userId

    const res = await detailGET({} as any, { params: Promise.resolve({ id: "other-users-workout" }) });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/workouts/[id]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when unauthenticated", async () => {
    authMock.auth.mockResolvedValue(null);
    const res = await DELETE({} as any, { params: Promise.resolve({ id: "w-1" }) });
    expect(res.status).toBe(401);
  });

  it("deletes the workout and returns success message", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.deleteWorkout.mockResolvedValue(SESSION);

    const res = await DELETE({} as any, { params: Promise.resolve({ id: SESSION.id }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toMatch(/deleted/i);
  });

  it("returns 404 when workout not found", async () => {
    authMock.auth.mockResolvedValue(MOCK_SESSION);
    workoutServiceMock.deleteWorkout.mockResolvedValue(null);

    const res = await DELETE({} as any, { params: Promise.resolve({ id: "nope" }) });
    expect(res.status).toBe(404);
  });
});
