// FILE PATH: app/api/geocode/route.ts   (NEW)
import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { PK_BOUNDS } from "@/lib/constants/listing-options";
import { apiError, apiServerError, apiSuccess } from "@/lib/utils/api-response";
import { cacheGet, cacheSet } from "@/lib/utils/memory-cache";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

/**
 * GET /api/geocode?street=&block=&society=&district=&city=&province=
 * Listing form me likhe hue pate ko map ke pin me badalta hai (OpenStreetMap Nominatim, koi key nahi).
 * Pehle poora pata dhoondta hai, na mile to society, phir city. "precision" batata hai pin kitna sahi hai.
 *
 * Nominatim ke rules: 1 second me 1 request aur jawab yaad rakhna. Is liye yahan delay aur cache hai.
 * Sirf login user istemal kar sakta hai.
 */

type Precision = "street" | "area" | "city";
interface Pin {
  lat: number;
  lng: number;
  precision: Precision;
}

const g = globalThis as unknown as { __geoNext?: number };

/** Har request ke beech kam az kam 1.1 second */
async function takeTurn() {
  const now = Date.now();
  const at = Math.max(now, g.__geoNext ?? 0);
  g.__geoNext = at + 1100;
  if (at > now) await new Promise((r) => setTimeout(r, at - now));
}

async function lookup(q: string): Promise<{ lat: number; lng: number } | null> {
  const key = `geo:${q.toLowerCase()}`;
  const hit = cacheGet<{ lat: number; lng: number } | "none">(key);
  if (hit) return hit === "none" ? null : hit;

  await takeTurn();
  const url = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q, format: "jsonv2", limit: "1", countrycodes: "pk", "accept-language": "en" })}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "SeasonMarketing/1.0 (https://seasonmarketing.com.pk)" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Geocoder ${res.status}`);
  const row = ((await res.json()) as { lat: string; lon: string }[])[0];
  const lat = Number(row?.lat);
  const lng = Number(row?.lon);
  const ok = lat >= PK_BOUNDS.minLat && lat <= PK_BOUNDS.maxLat && lng >= PK_BOUNDS.minLng && lng <= PK_BOUNDS.maxLng;
  cacheSet(key, ok ? { lat, lng } : "none", 24 * 60 * 60 * 1000);
  return ok ? { lat, lng } : null;
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const limited = enforceRateLimit(req, "geocode", 60, 10 * 60 * 1000, user.id);
    if (limited) return limited;

    const sp = new URL(req.url).searchParams;
    const get = (k: string) => (sp.get(k) ?? "").trim().slice(0, 120);
    const [street, block, society, district, city, province] = ["street", "block", "society", "district", "city", "province"].map(get);
    if (!city) return apiError("City is required", 400, "NO_CITY");

    const join = (...parts: string[]) => parts.filter(Boolean).join(", ");
    const tries: { q: string; precision: Precision }[] = [];
    if (street) tries.push({ q: join(street, society, city), precision: "street" });
    if (block && society) tries.push({ q: join(block, society, city), precision: "area" });
    if (society) tries.push({ q: join(society, city), precision: "area" });
    tries.push({ q: join(city, district === city ? "" : district, province), precision: "city" });

    let pin: Pin | null = null;
    for (const t of tries) {
      const found = await lookup(t.q);
      if (found) {
        pin = { ...found, precision: t.precision };
        break;
      }
    }
    return apiSuccess({ pin });
  } catch (err) {
    return apiServerError(err, "GEOCODE");
  }
}