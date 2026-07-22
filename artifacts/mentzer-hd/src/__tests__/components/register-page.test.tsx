// @vitest-environment jsdom
/**
 * Register Page — Component Tests
 * Tests form rendering, password match validation, independent show/hide toggles,
 * and success/failure flows including API call + auto sign-in.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ── Hoisted mock refs (available inside vi.mock factories) ────────────────────
const { mockPush, mockRefresh, mockSignIn, mockToastError } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockSignIn: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

vi.mock("next-auth/react", () => ({
  signIn: mockSignIn,
}));

vi.mock("sonner", () => ({
  toast: { error: mockToastError, success: vi.fn() },
}));

// ── Component under test ──────────────────────────────────────────────────────
import RegisterPage from "@/app/(auth)/register/page";

const VALID = {
  name: "Test User",
  email: "new@mentzer.test",
  password: "ValidPass1!",
};

describe("RegisterPage", () => {
  // Dedicated fetch mock — assigned via direct global property, NOT vi.stubGlobal
  // so vi.unstubAllGlobals() cannot accidentally nuke the jsdom `document` global.
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock = vi.fn();
    // Overwrite global.fetch directly — safe in jsdom, won't affect other globals
    (global as Record<string, unknown>).fetch = fetchMock;
  });


  // ── Rendering ──────────────────────────────────────────────────────────────

  it("renders all four form fields", () => {
    render(<RegisterPage />);
    expect(screen.getByLabelText(/^name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
  });

  it("renders the create account submit button", () => {
    render(<RegisterPage />);
    expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument();
  });

  it("renders a link back to sign in", () => {
    render(<RegisterPage />);
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/login");
  });

  // ── Show/hide password toggles ─────────────────────────────────────────────

  it("both password fields start as type=password", () => {
    render(<RegisterPage />);
    expect(screen.getByLabelText(/^password/i)).toHaveAttribute("type", "password");
    expect(screen.getByLabelText(/confirm password/i)).toHaveAttribute("type", "password");
  });

  it("password toggle shows only its own field", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);
    const toggles = screen.getAllByRole("button", { name: /show password/i });
    await user.click(toggles[0]);
    expect(screen.getByLabelText(/^password/i)).toHaveAttribute("type", "text");
    expect(screen.getByLabelText(/confirm password/i)).toHaveAttribute("type", "password");
  });

  it("confirm password toggle shows only its own field", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);
    const toggles = screen.getAllByRole("button", { name: /show password/i });
    await user.click(toggles[1]);
    expect(screen.getByLabelText(/confirm password/i)).toHaveAttribute("type", "text");
    expect(screen.getByLabelText(/^password/i)).toHaveAttribute("type", "password");
  });

  it("clicking password toggle twice restores type=password", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);
    const toggles = screen.getAllByRole("button", { name: /show password/i });
    await user.click(toggles[0]);
    await user.click(toggles[0]);
    expect(screen.getByLabelText(/^password/i)).toHaveAttribute("type", "password");
  });

  // ── Validation ─────────────────────────────────────────────────────────────

  it("shows error when passwords do not match", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/^name/i), VALID.name);
    await user.type(screen.getByLabelText(/^email/i), VALID.email);
    await user.type(screen.getByLabelText(/^password/i), "ValidPass1!");
    await user.type(screen.getByLabelText(/confirm password/i), "DifferentPass1!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/do not match/i)).toBeInTheDocument();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows error when password has no uppercase letter", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/^name/i), VALID.name);
    await user.type(screen.getByLabelText(/^email/i), VALID.email);
    await user.type(screen.getByLabelText(/^password/i), "nouppercase1!");
    await user.type(screen.getByLabelText(/confirm password/i), "nouppercase1!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/uppercase/i)).toBeInTheDocument();
    });
  });

  it("shows error when password has no number", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/^name/i), VALID.name);
    await user.type(screen.getByLabelText(/^email/i), VALID.email);
    await user.type(screen.getByLabelText(/^password/i), "NoNumberHere!");
    await user.type(screen.getByLabelText(/confirm password/i), "NoNumberHere!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/number/i)).toBeInTheDocument();
    });
  });

  // ── Success flow ───────────────────────────────────────────────────────────

  it("POSTs to /api/auth/register and auto-signs-in on valid submission", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ user: { id: "u1" } }),
    });
    mockSignIn.mockResolvedValue({ error: null });

    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/^name/i), VALID.name);
    await user.type(screen.getByLabelText(/^email/i), VALID.email);
    await user.type(screen.getByLabelText(/^password/i), VALID.password);
    await user.type(screen.getByLabelText(/confirm password/i), VALID.password);
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/auth/register",
        expect.objectContaining({ method: "POST" }),
      );
    });

    await waitFor(() => expect(mockSignIn).toHaveBeenCalled());
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/dashboard"));
  });

  // ── Failure flow ───────────────────────────────────────────────────────────

  it("shows toast error when API returns an error", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ error: "An account with this email already exists." }),
    });

    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/^name/i), VALID.name);
    await user.type(screen.getByLabelText(/^email/i), VALID.email);
    await user.type(screen.getByLabelText(/^password/i), VALID.password);
    await user.type(screen.getByLabelText(/confirm password/i), VALID.password);
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => expect(mockToastError).toHaveBeenCalled());
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("disables the button and shows loading text while submitting", async () => {
    fetchMock.mockImplementation(() => new Promise(() => {})); // never resolves

    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/^name/i), VALID.name);
    await user.type(screen.getByLabelText(/^email/i), VALID.email);
    await user.type(screen.getByLabelText(/^password/i), VALID.password);
    await user.type(screen.getByLabelText(/confirm password/i), VALID.password);
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /creating account/i })).toBeDisabled();
    });
  });
});
