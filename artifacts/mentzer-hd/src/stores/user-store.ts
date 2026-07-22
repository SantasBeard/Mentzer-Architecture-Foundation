import { create } from "zustand";
import type { Plan, Role } from "@/types";

interface UserState {
  // Hydrated from the server session — do NOT store sensitive data
  id: string | null;
  name: string | null;
  email: string | null;
  image: string | null;
  role: Role;
  plan: Plan;

  // Actions
  setUser: (user: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: Role;
    plan?: Plan;
  }) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>()((set) => ({
  id: null,
  name: null,
  email: null,
  image: null,
  role: "USER",
  plan: "FREE",

  setUser: (user) =>
    set({
      id: user.id,
      name: user.name ?? null,
      email: user.email ?? null,
      image: user.image ?? null,
      role: user.role ?? "USER",
      plan: user.plan ?? "FREE",
    }),

  clearUser: () =>
    set({
      id: null,
      name: null,
      email: null,
      image: null,
      role: "USER",
      plan: "FREE",
    }),
}));
