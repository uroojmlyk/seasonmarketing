// FILE PATH: features/home/components/NewProjectsSection.tsx   (REPLACE)
// New projects (off plan / instalments). Data: lib/constants/data.ts -> projects.
// Desktop: pehla project bara (baayen, poori unchai), baqi do daayen ek ke upar ek.
// Mobile: sab ek line me swipe.
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/constants/data";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

export default function NewProjectsSection() {
  if (!projects.length) return null;
  return (
    <Section tone="ivory">
      <SectionHeader
        title="New projects on instalments"
        text="Book early in upcoming and under-construction projects, and pay over time."
        action={{ label: "See all projects", href: "/properties?intent=project" }}
      />
      <div className={`${BODY_GAP} rail -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:grid-rows-2 md:overflow-visible md:px-0 md:pb-0 lg:h-[480px] lg:gap-5`}>
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/properties?intent=project&city=${p.location.toLowerCase()}`}
            style={{ "--i": i * 1.5 } as CSSProperties}
            className={`rv rv-wipe group relative w-[82%] shrink-0 snap-start overflow-hidden rounded-[22px] bg-pine md:w-auto ${
              i === 0 ? "aspect-[4/5] md:row-span-2 md:aspect-auto" : "aspect-[4/5] md:aspect-auto md:min-h-[200px]"
            }`}
          >
            <Image src={p.image} alt={p.name} fill sizes={i === 0 ? "(max-width:768px) 82vw, 50vw" : "(max-width:768px) 82vw, 50vw"} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent" />
            <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-night">{p.status}</span>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
              <div className="min-w-0">
                <h3 className={`font-wide font-semibold leading-tight text-white ${i === 0 ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>{p.name}</h3>
                <p className="mt-1.5 truncate text-sm text-white/70">
                  {p.location}, by {p.developer}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs text-white/60">Starting from</p>
                <p className="mt-0.5 text-lg font-semibold text-brand-400">{p.startingFrom.replace("PKR ", "PKR\u00a0")}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}