// FILE PATH: features/properties/components/detail/LocationMap.tsx   (REPLACE)
"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  lat?: number;
  lng?: number;
  location: string;
  title: string;
  /** Pin advertiser ne khud lagaya hai (asli listing) */
  exact?: boolean;
}

// Map tab load hota hai jab user us tak scroll kare: page fast rehta hai
export default function LocationMap({ lat, lng, location, title, exact }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setLoad(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hasPin = typeof lat === "number" && typeof lng === "number";
  const src = hasPin
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng! - 0.012}%2C${lat! - 0.007}%2C${lng! + 0.012}%2C${lat! + 0.007}&layer=mapnik&marker=${lat}%2C${lng}`
    : `https://maps.google.com/maps?q=${encodeURIComponent(location)}&z=13&output=embed`;
  const q = hasPin ? `${lat},${lng}` : encodeURIComponent(location);

  return (
    <div>
      <div ref={ref} className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-neutral-100 sm:aspect-[16/9]">
        {load ? (
          <iframe
            src={src}
            title={`Map showing ${title}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <div className="bg-grid absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink text-white/80">
            <p className="text-[16px] font-medium">Loading map...</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[17px] font-semibold text-ink">
          {location}
        </p>
        <div className="flex gap-2">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-5 text-[15px] font-bold text-ink ring-1 ring-neutral-200 transition-colors hover:bg-neutral-100"
          >
            Open in Google Maps
          </a>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-ink px-5 text-[15px] font-bold text-white transition-colors hover:bg-brand-600"
          >
            Directions
          </a>
        </div>
      </div>

      <p className="mt-3 text-[15px] leading-relaxed text-neutral-700">
        {exact
          ? "The advertiser placed this pin. Please confirm the exact place before you visit."
          : "The pin shows the approximate area of this listing. The exact address is shared by the advertiser when you enquire."}
      </p>
    </div>
  );
}