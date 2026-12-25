// FILE PATH: features/earth/geo.ts   (REPLACE)
//
// Har society ki asli jagah (lat / lon). Pehle lib/constants/societies/geo-pins.ts dekhta hai (wahan
// aap khud pakki pin rakh sakti hain), warna Google Geocoding se society ke "mapQuery" ka pata dhoondta
// hai (wahi jo society page ke map me hai) aur browser me yaad rakhta hai, taake har dafa na poochna pare.
// Is ke liye Google key par "Maps JavaScript API" aur "Geocoding API" on honi chahiye.

import { SOCIETY_PINS } from "@/lib/constants/societies/geo-pins";

export interface Pin {
  lat: number;
  lon: number;
  /** "exact" = aap ki rakhi hui pin, "google" / "osm" = Google ya OpenStreetMap ka dhoonda hua pata */
  src: "exact" | "google" | "osm";
  address?: string;
}

type Geocoder = { geocode: (r: { address: string; region?: string }) => Promise<{ results: { geometry: { location: { lat: () => number; lng: () => number } }; formatted_address: string }[] }> };
type MapsNs = { importLibrary: (n: string) => Promise<{ Geocoder: new () => Geocoder }> };

let mapsPromise: Promise<MapsNs> | null = null;
function loadMaps(key: string): Promise<MapsNs> {
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise((resolve, reject) => {
    const w = window as unknown as { google?: { maps?: MapsNs }; __smMapsReady?: () => void };
    if (w.google?.maps?.importLibrary) return resolve(w.google.maps);
    w.__smMapsReady = () => (w.google?.maps ? resolve(w.google.maps) : reject(new Error("maps")));
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__smMapsReady`;
    s.async = true;
    s.onerror = () => reject(new Error("maps script"));
    document.head.appendChild(s);
  });
  return mapsPromise;
}

const CACHE = "sm-geo-v1";
const readCache = (): Record<string, Pin> => {
  try {
    return JSON.parse(localStorage.getItem(CACHE) || "{}");
  } catch {
    return {};
  }
};

/** Society ki jagah (slug + pata dhoondne wali line, jaise "Nova City Islamabad") */
export async function societyPin(key: string, slug: string, query: string): Promise<Pin | null> {
  const fixed = SOCIETY_PINS[slug];
  if (fixed) return { lat: fixed.lat, lon: fixed.lng, src: "exact", address: fixed.note };
  const cache = readCache();
  if (cache[slug]) return cache[slug];
  try {
    const maps = await loadMaps(key);
    const { Geocoder } = await maps.importLibrary("geocoding");
    const res = await new Geocoder().geocode({ address: `${query}, Pakistan`, region: "pk" });
    const r = res.results[0];
    if (!r) return null;
    const pin: Pin = { lat: r.geometry.location.lat(), lon: r.geometry.location.lng(), src: "google", address: r.formatted_address };
    try {
      localStorage.setItem(CACHE, JSON.stringify({ ...readCache(), [slug]: pin }));
    } catch {
      // jagah na ho to bas yaad nahi rehta
    }
    return pin;
  } catch {
    return null;
  }
}

/**
 * Bina key: OpenStreetMap (Nominatim) se society ka pata. Sirf jab user kisi society par click kare (ek ek
 * kar ke, Nominatim ke qaide ke mutabiq), aur browser me yaad rakha jata hai.
 */
const OSM_CACHE = "sm-geo-osm-v1";
export async function societyPinFree(slug: string, query: string): Promise<Pin | null> {
  const fixed = SOCIETY_PINS[slug];
  if (fixed) return { lat: fixed.lat, lon: fixed.lng, src: "exact", address: fixed.note };
  let cache: Record<string, Pin> = {};
  try {
    cache = JSON.parse(localStorage.getItem(OSM_CACHE) || "{}");
  } catch {
    cache = {};
  }
  if (cache[slug]) return cache[slug];
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=pk&q=${encodeURIComponent(query)}`, {
      headers: { "Accept-Language": "en" },
    });
    const j = (await r.json()) as { lat: string; lon: string; display_name: string }[];
    if (!j[0]) return null;
    const pin: Pin = { lat: Number(j[0].lat), lon: Number(j[0].lon), src: "osm", address: j[0].display_name };
    try {
      localStorage.setItem(OSM_CACHE, JSON.stringify({ ...cache, [slug]: pin }));
    } catch {
      // yaad na rahe to koi baat nahi
    }
    return pin;
  } catch {
    return null;
  }
}