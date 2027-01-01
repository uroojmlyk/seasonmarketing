// FILE PATH: features/home/components/CitiesSection.tsx   (REPLACE)
// "Search by city": 5 shehar, 5 ghar, ek gali. Har tasveer usi ghar ki shakal me kati hai jo logo ke A me hai.
// Laptop: ghar alag alag unchai ke, sab ek zameen par. Mobile: ungli se swipe.
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { cities } from "@/lib/constants/home";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

const shown = cities.filter((c) => c.image).slice(0, 5);

// Ghar ki unchai (laptop) aur tasveer ka hissa
const HEIGHTS = ["lg:h-[500px]", "lg:h-[400px]", "lg:h-[560px]", "lg:h-[430px]", "lg:h-[350px]"];
const POS = ["40% 50%", "50% 60%", "50% 70%", "50% 60%", "50% 90%"];

export default function CitiesSection() {
  if (!shown.length) return null;
  return (
    <Section tone="sky">
      <SectionHeader title="Choose your city" action={{ label: "Search on the map", href: "/map-search" }} />

      <div className={`${BODY_GAP} rail -mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:px-0`}>
        <ul className="flex w-max items-end gap-3 border-b-[6px] border-ink lg:w-auto lg:gap-4">
          {shown.map((c, i) => (
            <li key={c.slug} style={{ "--i": i } as CSSProperties} className="rv rv-open w-[210px] shrink-0 sm:w-[240px] lg:w-auto lg:flex-1">
              <Link href={`/properties?city=${c.slug}`} prefetch={false} className="group block outline-none">
                <span className="mb-3 block text-center font-wide text-[1.5rem] leading-none text-ink transition-colors group-hover:text-brand-600 group-focus-visible:text-brand-600 lg:text-[1.75rem]">{c.name}</span>
                <span className={`relative block h-[320px] overflow-hidden bg-brand-500 [clip-path:polygon(50%_0,100%_90px,100%_100%,0_100%,0_90px)] ${HEIGHTS[i]}`}>
                  <Image
                    src={c.image}
                    alt={`Property in ${c.name}`}
                    fill
                    sizes="(max-width:1024px) 240px, 20vw"
                    style={{ objectPosition: POS[i] }}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}