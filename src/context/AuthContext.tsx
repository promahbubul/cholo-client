"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import type { LoginInput, RegisterInput } from "@/lib/validation";

type AuthContextValue = {
  user: User | null;
  loading: boolean; // true until we know whether someone is logged in
  login: (input: LoginInput) => Promise<User>;
  register: (input: Omit<RegisterInput, "confirmPassword">) => Promise<User>;
  loginWithGoogle: (credential: string) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User) => void; // e.g. after editing the profile
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Holds "who is logged in" for the whole app, so any component can call useAuth().
// We keep only the user object here. The token itself lives in an httpOnly cookie
// that JavaScript cannot read: that is the point, an XSS script cannot steal it.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On every page load (including a reload), ask the server who we are.
  // If the cookie is valid it answers with the user, otherwise with 401.
  useEffect(() => {
    api<User>("/auth/me")
      .then((res) => setUserState(res.data))
      .catch(() => setUserState(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const { data } = await api<User>("/auth/login", { method: "POST", body: input });
    setUserState(data);
    return data;
  }, []);

  const register = useCallback(async (input: Omit<RegisterInput, "confirmPassword">) => {
    const { data } = await api<User>("/auth/register", { method: "POST", body: input });
    setUserState(data);
    return data;
  }, []);

  const loginWithGoogle = useCallback(async (credential: string) => {
    const { data } = await api<User>("/auth/google", { method: "POST", body: { credential } });
    setUserState(data);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }); // the server clears the cookie
    // A full page load to the home page, not router.push:
    // - setting user to null here would make <RequireAuth> on a dashboard page jump to
    //   /login first, before we could send the user home
    // - it wipes everything the last user left in this tab's memory: cached API data
    //   (TanStack Query) and the dashboard pages Next.js keeps hidden for "back"
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the full reload is the point, see above
    window.location.assign("/");
  }, []);

  return (
    <AuthContext
      value={{ user, loading, login, register, loginWithGoogle, logout, setUser: setUserState }}
    >
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  const hydrated = useHydrated();
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");

  // The server never knows who is logged in, so it renders "still loading".
  // Parts of the page inside <Suspense> (like the Navbar) hydrate a moment later, and by
  // then /auth/me may already have answered. If they used the real user right away,
  // their first render would not match the server HTML: a hydration error. So while a
  // component hydrates it sees "still loading", like the server did, and the real value
  // one render later.
  if (!hydrated) return { ...ctx, user: null, loading: true };
  return ctx;
}
