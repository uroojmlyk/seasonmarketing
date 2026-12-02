"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/lib/db/models/User";

/**
 * Client auth hook.
 * - Fetches current user from /api/auth/me
 * - Provides logout
 * - Loading state for guards
 *
 * NOTE: Ye hook client components me use hota hai (dashboard layout, etc.)
 */

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "suspended" | "pending_verification";
}

interface UseAuthReturn {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  logout: () => Promise<void>;
}

/**
 * /api/auth/me call. Agar access token expire ho gaya (401) to refresh token se
 * silently naya token lo aur ek baar dobara try karo.
 */
async function fetchMe(): Promise<Response> {
  const opts: RequestInit = {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  };
  let res = await fetch("/api/auth/me", opts);
  if (res.status === 401) {
    try {
      const r = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (r.ok) res = await fetch("/api/auth/me", opts);
    } catch {
      // network error: original 401 response hi use hoga
    }
  }
  return res;
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetchMe();

      if (!res.ok) {
        setUser(null);
        setError(null);
        return;
      }

      const data = await res.json();
      setUser(data.data?.user ?? null);
      setError(null);
    } catch {
      setUser(null);
      setError("Network error");
    }
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);
    await fetchUser();
    setLoading(false);
  }, [fetchUser]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Even if network fails, we redirect
    } finally {
      setUser(null);
      router.push("/sign-in");
      router.refresh();
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await fetchUser();
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchUser]);

  return { user, loading, error, refetch, logout };
}