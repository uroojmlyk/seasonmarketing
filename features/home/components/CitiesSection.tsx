// FILE PATH: features/home/components/CitiesSection.tsx   (REPLACE)
// "Search by city": lambi (portrait) tasveeron wale cards. Desktop par 5 ek line me, mobile par swipe.
// Har card par city ka naam, sale / rent ginti aur sab se kam qeemat (lib/constants/home.ts ka live data).
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { cities } from "@/lib/constants/home";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

const shown = cities.filter((c) => c.image && c.buyCount + c.rentCount > 0).slice(0, 5);

export default function CitiesSection() {
  if (!shown.length) return null;
  return (
    <Section tone="sky">
      <SectionHeader
        title="Search by city"
        text="Each city has its own societies, prices and map. Pick one to see what is available."
        action={{ label: "Search on the map", href: "/map-search" }}
      />

      <div className={`${BODY_GAP} rail -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0`}>
        {shown.map((c, i) => (
          <Link
            key={c.slug}
            href={`/properties?city=${c.slug}`}
            style={{ "--i": i } as CSSProperties}
            className="rv rv-unveil group relative aspect-[3/4] w-[62%] shrink-0 snap-start overflow-hidden rounded-[22px] bg-stone sm:w-[38%] md:w-[30%] lg:aspect-[4/5] lg:w-auto"
          >
            <Image src={c.image} alt={`Property in ${c.name}`} fill sizes="(max-width:1024px) 60vw, 20vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="font-wide text-2xl font-semibold leading-none sm:text-[1.7rem]">{c.name}</h3>
              <p className="mt-2 text-[13px] text-white/75">
                {c.buyCount.toLocaleString("en-PK")} for sale, {c.rentCount.toLocaleString("en-PK")} for rent
              </p>
              {c.startingPrice && <p className="mt-3 border-t border-white/20 pt-3 text-sm font-semibold">From {c.startingPrice}</p>}
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}