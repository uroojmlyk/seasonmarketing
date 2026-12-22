// FILE PATH: features/properties/components/listing/LocationPicker.tsx   (NEW)
// Map jo pate se khud pin lagata hai:
// - User society / street likh kar ruka to 1 second baad /api/geocode se jagah dhoond kar pin lag jata hai.
// - Pin ko ungli / mouse se khench kar ya map par click kar ke theek ghar par rakha ja sakta hai.
// - "I am at the property now": phone ki GPS location.
// - User ne pin khud rakh diya to pata badalne par bhi woh nahi hilta (jab tak "Find address again" na dabaye).
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationCrosshairs, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { PK_BOUNDS } from "@/lib/constants/listing-options";

export interface Pin {
  lat: number;
  lng: number;
}
export interface Address {
  street: string;
  block: string;
  society: string;
  district: string;
  city: string;
  province: string;
}
type Precision = "street" | "area" | "city";
type Status = "idle" | "finding" | "none" | "failed" | "manual" | "gps-denied" | Precision;

const ZOOM: Record<Precision, number> = { street: 17, area: 15, city: 12 };
const MESSAGE: Record<Status, string> = {
  idle: "Choose your city and write the address. The pin will come here by itself.",
  finding: "Finding your address on the map...",
  street: "Pin is on your street. If it is not exact, drag it to your property.",
  area: "Pin is in your area. Tap the map on your exact property.",
  city: "We found the city only. Zoom in and tap on your property.",
  none: "We could not find this address. Tap the map where your property is.",
  failed: "The map search is not working right now. Tap the map where your property is.",
  manual: "Location saved. You can still drag the pin.",
  "gps-denied": "Your phone did not share its location. Tap the map where your property is.",
};
const PIN_HTML =
  '<svg width="40" height="50" viewBox="0 0 40 50" xmlns="http://www.w3.org/2000/svg"><path d="M20 49C20 49 37 31.5 37 18.5A17 17 0 1 0 3 18.5C3 31.5 20 49 20 49Z" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/><circle cx="20" cy="18.5" r="6.5" fill="#fff"/></svg>';

export default function LocationPicker({ address, pin, onPin, error }: { address: Address; pin: Pin | null; onPin: (p: Pin) => void; error?: string }) {
  const box = useRef<HTMLDivElement>(null);
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const leaflet = useRef<any>(null);
  const map = useRef<any>(null);
  const marker = useRef<any>(null);
  /* eslint-enable @typescript-eslint/no-explicit-any */
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<Status>(pin ? "manual" : "idle");
  const manual = useRef(!!pin);
  const onPinRef = useRef(onPin);
  useEffect(() => {
    onPinRef.current = onPin;
  }, [onPin]);

  const place = useCallback((p: Pin, zoom?: number) => {
    const L = leaflet.current;
    if (!L || !map.current) return;
    if (!marker.current) {
      const icon = L.divIcon({ className: "", html: PIN_HTML, iconSize: [40, 50], iconAnchor: [20, 49] });
      marker.current = L.marker([p.lat, p.lng], { draggable: true, autoPan: true, icon, title: "Drag to your property" }).addTo(map.current);
      marker.current.on("dragend", () => {
        const at = marker.current.getLatLng();
        manual.current = true;
        setStatus("manual");
        onPinRef.current({ lat: at.lat, lng: at.lng });
      });
    } else marker.current.setLatLng([p.lat, p.lng]);
    if (zoom) map.current.setView([p.lat, p.lng], zoom);
  }, []);

  // Map ek dafa banta hai
  const firstPin = useRef(pin);
  useEffect(() => {
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !box.current || map.current) return;
      leaflet.current = L;
      const m = L.map(box.current, {
        scrollWheelZoom: false,
        maxBounds: [
          [PK_BOUNDS.minLat - 2, PK_BOUNDS.minLng - 2],
          [PK_BOUNDS.maxLat + 2, PK_BOUNDS.maxLng + 2],
        ],
        minZoom: 5,
      }).setView([30.3753, 69.3451], 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 19 }).addTo(m);
      m.on("click", (e: { latlng: Pin }) => {
        manual.current = true;
        const p = { lat: e.latlng.lat, lng: e.latlng.lng };
        place(p);
        setStatus("manual");
        onPinRef.current(p);
      });
      map.current = m;
      if (firstPin.current) place(firstPin.current, 16);
      setReady(true);
    })();
    return () => {
      dead = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
  }, [place]);

  const { street, block, society, district, city, province } = address;
  const find = useCallback(
    async (signal?: AbortSignal) => {
      setStatus("finding");
      try {
        const res = await fetch(`/api/geocode?${new URLSearchParams({ street, block, society, district, city, province })}`, { signal });
        const json = await res.json();
        if (signal?.aborted || manual.current) return;
        if (!res.ok || !json?.success) return setStatus("failed");
        const found = json.data.pin as (Pin & { precision: Precision }) | null;
        if (!found) return setStatus("none");
        place(found, ZOOM[found.precision]);
        setStatus(found.precision);
        onPinRef.current({ lat: found.lat, lng: found.lng });
      } catch {
        if (!signal?.aborted) setStatus("failed");
      }
    },
    [street, block, society, district, city, province, place]
  );

  // Likhna band karne ke 1 second baad khud dhoondo
  useEffect(() => {
    if (!ready || !city || manual.current) return;
    const ctl = new AbortController();
    const t = setTimeout(() => find(ctl.signal), 1000);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [ready, city, find]);

  const again = () => {
    manual.current = false;
    find();
  };
  const useGps = () => {
    if (!navigator.geolocation) return setStatus("gps-denied");
    setStatus("finding");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        manual.current = true;
        const p = { lat: coords.latitude, lng: coords.longitude };
        place(p, 18);
        setStatus("manual");
        onPinRef.current(p);
      },
      () => setStatus("gps-denied"),
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-lg border-[1.5px] border-neutral-400 bg-white px-4 text-[14.5px] font-bold text-ink transition-colors hover:border-brand-500 hover:text-brand-700 disabled:opacity-40";
  return (
    <div data-error={error ? "true" : undefined}>
      <div className={`overflow-hidden rounded-xl border-[1.5px] bg-white ${error ? "border-red-500" : "border-neutral-400"}`}>
        <p aria-live="polite" className={`flex min-h-[48px] items-center gap-3 px-4 py-2.5 text-[15px] font-semibold ${["street", "manual"].includes(status) ? "bg-emerald-50 text-emerald-900" : "bg-brand-50 text-ink"}`}>
          {status === "finding" && <span aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-brand-500 border-r-transparent" />}
          {MESSAGE[status]}
        </p>
        <div ref={box} role="application" aria-label="Map. Tap to place the pin on your property" className="z-0 h-[300px] w-full sm:h-[380px]" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={useGps} className={btn}>
          <FontAwesomeIcon icon={faLocationCrosshairs} className="!h-4 text-brand-600" />I am at the property now
        </button>
        <button type="button" onClick={again} disabled={!city || status === "finding"} className={btn}>
          <FontAwesomeIcon icon={faRotateRight} className="!h-3.5 text-brand-600" />
          Find address again
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[14px] font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}