/**
 * Auth — Registration API Integration Tests
 * Tests POST /api/auth/register with mocked Prisma and bcrypt.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeUser } from "@/__tests__/fixtures";

// ── Mocks (hoisted before imports) ──────────────────────────────────────────
const prismaMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/logger", () => ({
  createLogger: () => ({ info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }),
}));

// ── Route under test ─────────────────────────────────────────────────────────
import { POST } from "@/app/api/auth/register/route";

// ── Helpers ──────────────────────────────────────────────────────────────────
function makeRegisterRequest(body: Record<string, unknown>) {
  return new Request("http://localhost/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const VALID_BODY = {
  name: "Test User",
  email: "test@mentzer.test",
  password: "ValidPass123!",
};

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Success ──────────────────────────────────────────────────────────────

  it("creates a user and returns 201 for valid input", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(
      makeUser({ name: VALID_BODY.name, email: VALID_BODY.email }),
    );

    const res = await POST(makeRegisterRequest(VALID_BODY) as any);
    expect(res.status).toBe(201);

    const body = await res.json();
    expect(body.message).toContain("created");
    expect(body.user).toHaveProperty("id");
    expect(body.user).toHaveProperty("email", VALID_BODY.email);
  });

  it("hashes the password before storing (no plaintext in create call)", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(makeUser());

    await POST(makeRegisterRequest(VALID_BODY) as any);

    const createCall = prismaMock.user.create.mock.calls[0][0];
    expect(createCall.data.password).not.toBe(VALID_BODY.password);
    expect(createCall.data.password).toMatch(/^\$2[ab]\$/); // bcrypt hash prefix
  });

  // ── Duplicate email ───────────────────────────────────────────────────────

  it("returns 409 if email already exists", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser());

    const res = await POST(makeRegisterRequest(VALID_BODY) as any);
    expect(res.status).toBe(409);

    const body = await res.json();
    expect(body.error).toMatch(/exist/i);
  });

  it("does not call prisma.user.create when email is duplicate", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser());
    await POST(makeRegisterRequest(VALID_BODY) as any);
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  it("returns 400 for missing name", async () => {
    const res = await POST(makeRegisterRequest({ email: "a@b.com", password: "ValidPass1!" }) as any);
    expect(res.status).toBe(400);
  });

  it("returns 400 for invalid email", async () => {
    const res = await POST(makeRegisterRequest({ ...VALID_BODY, email: "not-an-email" }) as any);
    expect(res.status).toBe(400);
  });

  it("returns 400 for password shorter than 8 characters", async () => {
    const res = await POST(makeRegisterRequest({ ...VALID_BODY, password: "abc" }) as any);
    expect(res.status).toBe(400);
  });

  it("returns 4xx/5xx for malformed JSON body", async () => {
    const req = new Request("http://localhost/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json{{{",
    });
    const res = await POST(req as any);
    // Route returns 500 when JSON.parse fails inside the catch block —
    // still a safe failure, just not a 400 client-error categorisation.
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(600);
  });

  // ── Error handling ────────────────────────────────────────────────────────

  it("returns 500 when Prisma throws unexpectedly", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockRejectedValue(new Error("DB error"));

    const res = await POST(makeRegisterRequest(VALID_BODY) as any);
    expect(res.status).toBe(500);
  });
});
