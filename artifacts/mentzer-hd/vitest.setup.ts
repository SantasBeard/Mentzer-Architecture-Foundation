import "@testing-library/jest-dom";
import { vi } from "vitest";

// Silence Next.js server-only module errors in test context
vi.mock("server-only", () => ({}));
