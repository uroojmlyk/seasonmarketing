"use client";

import { useState } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight, faImage } from "@fortawesome/free-solid-svg-icons";

interface PropertyGalleryProps {
  images: string[];
  title?: string;
}

export default function PropertyGallery({ images, title = "Property" }: PropertyGalleryProps) {
  const [active, setActive] = useState(0);

  if (!images.length) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-400">
        <div className="text-center">
          <FontAwesomeIcon icon={faImage} className="mb-2 h-8 w-8" />
          <p className="text-sm">No images available</p>
        </div>
      </div>
    );
  }

  const prev = () => setActive((i) => (i - 1 + images.length) % images.length);
  const next = () => setActive((i) => (i + 1) % images.length);

  return (
    <div>
      {/* Main image */}
      <div className="group relative aspect-video overflow-hidden rounded-2xl bg-neutral-100">
        <Image
          src={images[active]}
          alt={`${title} — image ${active + 1}`}
          fill
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover"
          priority
          unoptimized={
            images[active].includes("placehold.co") || images[active].startsWith("data:")
          }
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-black/70"
              aria-label="Previous image"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-black/70"
              aria-label="Next image"
            >
              <FontAwesomeIcon icon={faChevronRight} className="h-4 w-4" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white">
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-square overflow-hidden rounded-lg border-2 transition ${
                i === active
                  ? "border-brand-500"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img}
                alt={`Thumbnail ${i + 1}`}
                fill
                sizes="100px"
                className="object-cover"
                unoptimized={
                  img.includes("placehold.co") || img.startsWith("data:")
                }
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}