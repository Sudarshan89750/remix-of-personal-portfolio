"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { ApiError } from "./api";
import type { Me } from "./types";
import { getMode, setMode } from "./mode";
import { createClient } from "@/lib/supabase/client";
import { HAS_SUPABASE } from "./config";

type AuthCtx = {
  user: Me | null;
  loading: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (firstName: string, lastName: string, email: string, password: string) => Promise<"code" | "done">;
  verifyCode: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

function mapProfile(row: Record<string, unknown>, email: string): Me {
  return {
    id: String(row.id),
    email,
    first_name: String(row.first_name ?? ""),
    last_name: String(row.last_name ?? ""),
    city: (row.city as string) ?? null,
    state: (row.state as string) ?? null,
    country: (row.country as string) ?? null,
    avatar_url: (row.avatar_url as string) ?? null,
    bio: (row.bio as string) ?? null,
    skills: (row.skills as string[]) ?? [],
    hourly_rate: row.hourly_rate != null ? Number(row.hourly_rate) : null,
    status: String(row.status ?? "approved"),
    role: String(row.role ?? "talent"),
    membership_tier: String(row.membership_tier ?? "free"),
    availability_status: (row.availability_status as string) ?? null,
  };
}

async function loadProfile(authUser: User): Promise<Me> {
  const supabase = createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, first_name, last_name, role, status, membership_tier, bio, city, state, country, avatar_url, skills, hourly_rate, availability_status, created_at, updated_at"
    )
    .eq("id", authUser.id)
    .maybeSingle();
  if (!profile) {
    const metaType = String(authUser.user_metadata?.account_type ?? "talent");
    /* Never trust metadata for admin — only profiles.role grants admin */
    const role = metaType === "business" ? "business" : "talent";
    return {
      id: authUser.id,
      email: authUser.email ?? "",
      first_name: String(authUser.user_metadata?.first_name ?? ""),
      last_name: String(authUser.user_metadata?.last_name ?? ""),
      status: "approved",
      role,
      membership_tier: "free",
    };
  }
  return mapProfile(profile as Record<string, unknown>, authUser.email ?? "");
}

/** Session-first: avoids a network getUser when we already have the user. */
async function loadMe(existing?: User | null): Promise<Me | null> {
  const supabase = createClient();
  let authUser = existing ?? null;
  if (!authUser) {
    const { data } = await supabase.auth.getSession();
    authUser = data.session?.user ?? null;
  }
  if (!authUser) return null;
  return loadProfile(authUser);
}

async function loadMeAfterSignup(expectedRole: "talent" | "business"): Promise<Me | null> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const me = await loadMe();
    if (me?.first_name && (me.role === expectedRole || me.role === "admin")) return me;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return loadMe();
}

function applyPreference(me: Me | null) {
  if (!me) return;
  if (me.role === "admin") setMode("admin");
  else if (me.role === "business") setMode("business");
  else setMode("talent");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const skipListener = useRef(false);

  const refresh = useCallback(async () => {
    if (!HAS_SUPABASE) {
      setUser(null);
      return;
    }
    try {
      setUser(await loadMe());
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (!HAS_SUPABASE) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const supabase = createClient();

    (async () => {
      try {
        const me = await loadMe();
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (skipListener.current) return;
      if (event === "SIGNED_OUT") {
        if (!cancelled) setUser(null);
        return;
      }
      try {
        const me = await loadMe(session?.user ?? null);
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) setUser(null);
      }
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const supabase = createClient();
    skipListener.current = true;
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new ApiError(error.message, 401);
      const me = await loadMe(data.user);
      applyPreference(me);
      setUser(me);
    } finally {
      // Let later token refreshes through the listener.
      window.setTimeout(() => {
        skipListener.current = false;
      }, 0);
    }
  }, []);

  const signup = useCallback(
    async (firstName: string, lastName: string, email: string, password: string) => {
      const accountType = getMode() === "business" ? "business" : "talent";
      const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
      const mailed = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password, accountType, redirectTo }),
      });
      if (mailed.status === 503) {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: { first_name: firstName, last_name: lastName, account_type: accountType },
          },
        });
        if (error) throw new ApiError(error.message, 400);
        if (!data.session) {
          throw new ApiError("Confirm your email, then sign in. We sent a link to that address.", 202);
        }
      } else {
        const payload = (await mailed.json().catch(() => null)) as { error?: string; confirm?: boolean } | null;
        if (!mailed.ok) throw new ApiError(payload?.error || "Could not create the account.", mailed.status);
        if (payload?.confirm) return "code";
      }
      skipListener.current = true;
      try {
        const me = await loadMeAfterSignup(accountType);
        applyPreference(me);
        setUser(me);
      } finally {
        window.setTimeout(() => {
          skipListener.current = false;
        }, 0);
      }
      return "done";
    },
    []
  );

  const verifyCode = useCallback(async (email: string, code: string) => {
    const accountType = getMode() === "business" ? "business" : "talent";
    const supabase = createClient();
    skipListener.current = true;
    try {
      const { data, error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: "signup" });
      if (error) throw new ApiError("That code is wrong or expired.", 400);
      const me = data.user ? await loadProfile(data.user) : await loadMeAfterSignup(accountType);
      applyPreference(me);
      setUser(me);
    } finally {
      window.setTimeout(() => {
        skipListener.current = false;
      }, 0);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await createClient().auth.signOut();
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  return (
    <Ctx.Provider value={{ user, loading, refresh, login, signup, verifyCode, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
