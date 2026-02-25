import { create } from "zustand";

import type { AuthUser } from "@/services/api/auth";

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setAuth: (payload: { token?: string; user?: AuthUser }) => void;
  updateUser: (fields: Partial<AuthUser>) => void;
  clearAuth: () => void;
}

const getInitialToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
};

const getInitialUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("currentUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  token: getInitialToken(),
  user: getInitialUser(),
  setAuth: ({ token, user }) =>
    set((state) => {
      const nextToken = token ?? state.token;
      const nextUser = user ?? state.user;

      if (typeof window !== "undefined") {
        if (nextToken) localStorage.setItem("token", nextToken);
        if (nextUser) localStorage.setItem("currentUser", JSON.stringify(nextUser));
      }

      return {
        token: nextToken,
        user: nextUser,
      };
    }),
  updateUser: (fields) =>
    set((state) => {
      if (!state.user) return state;
      const nextUser = { ...state.user, ...fields };
      if (typeof window !== "undefined") {
        localStorage.setItem("currentUser", JSON.stringify(nextUser));
      }
      return { user: nextUser };
    }),
  clearAuth: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");
    }
    set({ token: null, user: null });
  },
}));
