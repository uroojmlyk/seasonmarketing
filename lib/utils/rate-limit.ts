import { NextRequest, NextResponse } from "next/server";

/**
 * Simple sliding-window rate limiter (in-memory).
 *
 * NOTE: Vercel/serverless par har instance ki apni memory hoti hai, isliye ye
 * "best effort" protection hai (brute force aur spam ko kaafi had tak rokta hai).
 * Bade traffic ke liye Upstash Redis (@upstash/ratelimit) lagana behtar hai,
 * is file ka interface same rakha gaya hai taake baad me sirf andar ka code badle.
 */

type Entry = { count: number; resetAt: number };

const globalForRl = globalThis as unknown as {
  __rateLimitStore?: Map<string, Entry>;
};
const store: Map<string, Entry> =
  globalForRl.__rateLimitStore ?? (globalForRl.__rateLimitStore = new Map());

const MAX_KEYS = 10_000;

function cleanup(now: number) {
  if (store.size < MAX_KEYS) return;
  for (const [k, v] of store) {
    if (v.resetAt <= now) store.delete(k);
  }
  // Phir bhi bohot bara ho to purane nikal do
  if (store.size >= MAX_KEYS) {
    const overflow = store.size - MAX_KEYS + 1000;
    let i = 0;
    for (const k of store.keys()) {
      store.delete(k);
      if (++i >= overflow) break;
    }
  }
}

export function getClientIp(req: NextRequest | Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  cleanup(now);

  const entry = store.get(key);
  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSec: 0 };
  }

  entry.count += 1;
  if (entry.count > limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { ok: true, remaining: limit - entry.count, retryAfterSec: 0 };
}

export function tooManyRequests(retryAfterSec: number): NextResponse {
  const mins = Math.ceil(retryAfterSec / 60);
  const wait =
    retryAfterSec < 60 ? `${retryAfterSec} seconds` : `${mins} minute${mins > 1 ? "s" : ""}`;
  return NextResponse.json(
    {
      success: false,
      error: `Too many requests. Please try again in ${wait}.`,
      code: "RATE_LIMITED",
    },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
  );
}

/**
 * Route ke start me use karo:
 *   const limited = enforceRateLimit(req, "login", 10, 15 * 60 * 1000);
 *   if (limited) return limited;
 *
 * `extraKey` (e.g. email ya userId) do to limit us key par bhi alag se lagti hai.
 */
export function enforceRateLimit(
  req: NextRequest | Request,
  name: string,
  limit: number,
  windowMs: number,
  extraKey?: string
): NextResponse | null {
  const ip = getClientIp(req);
  const byIp = rateLimit(`${name}:ip:${ip}`, limit, windowMs);
  if (!byIp.ok) return tooManyRequests(byIp.retryAfterSec);

  if (extraKey) {
    const byKey = rateLimit(`${name}:key:${extraKey}`, limit, windowMs);
    if (!byKey.ok) return tooManyRequests(byKey.retryAfterSec);
  }
  return null;
}