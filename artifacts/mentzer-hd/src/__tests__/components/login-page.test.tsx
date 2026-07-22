// @vitest-environment jsdom
/**
 * Login Page — Component Tests
 * Tests form rendering, client-side validation, show/hide password,
 * and success/failure flows.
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
  useSearchParams: () => ({ get: () => null }),
}));

vi.mock("next-auth/react", () => ({
  signIn: mockSignIn,
}));

vi.mock("sonner", () => ({
  toast: { error: mockToastError, success: vi.fn() },
}));

// ── Component under test ──────────────────────────────────────────────────────
import LoginPage from "@/app/(auth)/login/page";

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  it("renders all form fields and the submit button", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    // Exact match avoids collision with the "Show password" toggle button aria-label
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("renders a 'Create one' link to the register page", () => {
    render(<LoginPage />);
    expect(screen.getByRole("link", { name: /create one/i })).toHaveAttribute("href", "/register");
  });

  it("renders a 'Forgot password?' link", () => {
    render(<LoginPage />);
    expect(screen.getByText(/forgot password/i)).toBeInTheDocument();
  });

  // ── Show/hide password ─────────────────────────────────────────────────────

  it("password field is type='password' by default", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });

  it("clicking the eye button reveals the password", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    const toggle = screen.getByRole("button", { name: /show password/i });
    await user.click(toggle);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
  });

  it("clicking the eye button again hides the password", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    const toggle = screen.getByRole("button", { name: /show password/i });
    await user.click(toggle);
    await user.click(toggle);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });

  // ── Validation ─────────────────────────────────────────────────────────────

  it("does not call signIn when form is empty", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => {
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });

  it("shows email validation error when email is empty on submit", async () => {
    // NOTE: typing a badly-formatted address into type="email" triggers jsdom's
    // native HTML constraint validation which suppresses the form submit event,
    // so react-hook-form / zod never run.  An EMPTY email bypasses native
    // required-check (no `required` attr) while still failing zod's .email().
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.type(screen.getByLabelText("Password"), "anypassword");
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    });
  });

  // ── Success flow ───────────────────────────────────────────────────────────

  it("calls signIn with credentials and redirects on success", async () => {
    mockSignIn.mockResolvedValue({ error: null });
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "ValidPass123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("credentials", {
        email: "test@example.com",
        password: "ValidPass123!",
        redirect: false,
      });
    });

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/dashboard"));
  });

  // ── Failure flow ───────────────────────────────────────────────────────────

  it("shows toast error on invalid credentials", async () => {
    mockSignIn.mockResolvedValue({ error: "CredentialsSignin" });
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "WrongPass123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(mockToastError).toHaveBeenCalled());
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("disables the submit button while signing in", async () => {
    mockSignIn.mockImplementation(() => new Promise(() => {}));
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "ValidPass123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      const btn = screen.getByRole("button", { name: /signing in/i });
      expect(btn).toBeDisabled();
    });
  });
});
