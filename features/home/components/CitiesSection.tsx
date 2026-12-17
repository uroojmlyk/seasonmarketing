// FILE PATH: features/home/components/CitiesSection.tsx   (REPLACE)
// "Explore by city". Bari pehli city + baqi grid. Har card par sale / rent ginti
// aur sab se kam qeemat (lib/constants/home.ts ka live data).
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { cities } from "@/lib/constants/home";
import { BODY_GAP, FadeIn, Section, SectionHeader } from "./HomeUI";

const shown = cities.filter((c) => c.image && c.buyCount + c.rentCount > 0).slice(0, 5);

export default function CitiesSection() {
  if (!shown.length) return null;
  return (
    <Section tone="dark">
      <SectionHeader
        dark
        eyebrow="Explore by city"
        title="Where do you want to live?"
        text="Start with your city. Each one has its own societies, prices and map."
        action={{ label: "Open the map", href: "/map-search" }}
      />

      <div className={`${BODY_GAP} grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] sm:gap-4 lg:auto-rows-[210px] lg:grid-cols-4`}>
        {shown.map((c, i) => (
          <FadeIn key={c.slug} delay={i * 60} className={i === 0 ? "col-span-2 row-span-2 sm:row-span-1 lg:row-span-2" : ""}>
            <Link href={`/properties?city=${c.slug}`} className="group relative block h-full overflow-hidden rounded-2xl bg-white/5">
              <Image
                src={c.image}
                alt={`Property in ${c.name}`}
                fill
                sizes={i === 0 ? "(max-width:1024px) 100vw, 50vw" : "(max-width:640px) 100vw, 25vw"}
                className="object-cover transition duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-5">
                <div className="min-w-0">
                  <h3 className={`font-display font-bold tracking-tight ${i === 0 ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"}`}>{c.name}</h3>
                  <p className="mt-0.5 text-xs text-white/75 sm:text-[13px]">
                    {c.buyCount} for sale · {c.rentCount} for rent
                  </p>
                  {c.startingPrice && i === 0 && <p className="mt-1 text-sm font-semibold text-brand-300">From {c.startingPrice}</p>}
                </div>
                <span className="hidden h-9 w-9 shrink-0 sm:flex items-center justify-center rounded-full bg-white text-ink transition-colors group-hover:bg-brand-500 group-hover:text-white">
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </FadeIn>
        ))}
      </div>
    </Section>
  );
}