// FILE PATH: features/home/components/QuickStartSection.tsx   (REPLACE)
// "What are you looking for?" Search ke foran baad 5 seedhe raaste,
// taake naya user sochne ke bajaye ek click me sahi jagah pahunche.
// Ginti asli listings data se banti hai.
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faArrowRight, faBuilding, faCity, faHouse, faKey, faMapLocationDot } from "@fortawesome/free-solid-svg-icons";
import { allProperties, projects } from "@/lib/constants/data";
import { BODY_GAP, FadeIn, Section, SectionHeader } from "./HomeUI";

const count = (intent: "buy" | "rent", category?: string) =>
  allProperties.filter((p) => p.intent === intent && (!category || p.category === category)).length;

const TILES: { title: string; text: string; href: string; icon: IconDefinition; count: number; unit: string; image: string }[] = [
  { title: "Buy a home", text: "Houses, flats and portions", href: "/properties?intent=buy&category=homes", icon: faHouse, count: count("buy", "homes"), unit: "homes", image: "/images/house-3.jpg" },
  { title: "Rent a home", text: "Monthly rentals, furnished or not", href: "/properties?intent=rent&category=homes", icon: faKey, count: count("rent", "homes"), unit: "rentals", image: "/images/flat-2.jpg" },
  { title: "Buy a plot", text: "Residential and commercial plots", href: "/properties?intent=buy&category=plots", icon: faMapLocationDot, count: count("buy", "plots"), unit: "plots", image: "/images/plot-1.jpg" },
  { title: "Commercial", text: "Shops, offices and buildings", href: "/properties?intent=buy&category=commercial", icon: faBuilding, count: count("buy", "commercial") + count("rent", "commercial"), unit: "listings", image: "/images/shop-1.jpg" },
  { title: "New projects", text: "Off plan and on instalments", href: "/properties?intent=project", icon: faCity, count: projects.length, unit: "projects", image: "/images/project-1.jpg" },
];

export default function QuickStartSection() {
  return (
    <Section tone="charcoal">
      <SectionHeader dark eyebrow="Start here" title="What are you looking for?" text="Pick one to jump straight to matching listings." />
      <div className={`${BODY_GAP} grid grid-cols-2 gap-3 md:grid-cols-5 lg:gap-4`}>
        {TILES.map((t, i) => (
          <FadeIn key={t.title} delay={i * 50} className={i === TILES.length - 1 ? "col-span-2 md:col-span-1" : ""}>
            <Link
              href={t.href}
              className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-2xl ring-1 ring-white/10 transition-shadow hover:ring-brand-500 sm:h-52 lg:h-64"
            >
              <Image src={t.image} alt="" fill sizes="(max-width:768px) 50vw, 20vw" className="object-cover transition duration-700 group-hover:scale-[1.06]" />
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05)_0%,rgba(0,0,0,0.35)_45%,rgba(0,0,0,0.88)_100%)]" />
              <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-ink shadow transition-colors group-hover:bg-brand-500 group-hover:text-white">
                <FontAwesomeIcon icon={t.icon} className="h-4 w-4" />
              </span>
              <span className="relative p-4">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-white sm:text-lg">{t.title}</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 shrink-0 text-white transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-0.5 block text-[13px] font-medium leading-snug text-white/85 sm:text-sm">{t.text}</span>
                {t.count > 0 && (
                  <span className="mt-2 inline-block rounded-full bg-brand-500 px-2.5 py-0.5 text-xs font-bold text-white">
                    {t.count} {t.unit}
                  </span>
                )}
              </span>
            </Link>
          </FadeIn>
        ))}
      </div>
    </Section>
  );
}