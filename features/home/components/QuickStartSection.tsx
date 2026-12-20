// FILE PATH: features/home/components/QuickStartSection.tsx   (REPLACE)
// "Start with what you need": 5 seedhe raaste (buy, rent, plots, commercial, new projects).
// Desktop: baayen bari list, daayen ek bari tasveer jo mouse / keyboard focus ke sath badalti hai.
// Mobile: har row ke sath chhoti tasveer. Ginti asli listings data se banti hai.
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { allProperties, projects } from "@/lib/constants/data";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

const count = (intent: "buy" | "rent", category?: string) =>
  allProperties.filter((p) => p.intent === intent && (!category || p.category === category)).length;

const ROWS: { title: string; text: string; href: string; count: number; unit: string; image: string }[] = [
  { title: "Buy a home", text: "Houses, flats, portions and penthouses", href: "/properties?intent=buy&category=homes", count: count("buy", "homes"), unit: "homes", image: "/images/house-2.jpg" },
  { title: "Rent a home", text: "Monthly rentals, furnished or not", href: "/properties?intent=rent&category=homes", count: count("rent", "homes"), unit: "rentals", image: "/images/flat-3.jpg" },
  { title: "Buy a plot", text: "Residential and commercial plots in approved societies", href: "/properties?intent=buy&category=plots", count: count("buy", "plots"), unit: "plots", image: "/images/plot-2.jpg" },
  { title: "Commercial", text: "Shops, offices and whole buildings", href: "/properties?intent=buy&category=commercial", count: count("buy", "commercial") + count("rent", "commercial"), unit: "listings", image: "/images/office-2.jpg" },
  { title: "New projects", text: "Book early and pay in instalments", href: "/properties?intent=project", count: projects.length, unit: "projects", image: "/images/islamabadhero.jpg" },
];

export default function QuickStartSection() {
  const [active, setActive] = useState(0);

  return (
    <Section tone="marble">
      <SectionHeader title="Start with what you need" text="One click takes you to matching listings. You can narrow it down by city, price and size after that." />

      <div className={`${BODY_GAP} grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16`}>
        <ul className="min-w-0 border-b border-night/15">
          {ROWS.map((r, i) => (
            <li key={r.title} className="border-t border-night/15">
              <Link
                href={r.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group flex items-center gap-4 py-5 outline-none sm:gap-6 sm:py-6 lg:py-7"
              >
                {/* Mobile thumbnail */}
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone lg:hidden">
                  <Image src={r.image} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block font-wide text-[1.4rem] font-semibold leading-tight transition-colors sm:text-3xl lg:text-[2.35rem] ${
                      active === i ? "lg:text-night" : "lg:text-night/45"
                    } group-hover:text-brand-600 group-focus-visible:text-brand-600`}
                  >
                    {r.title}
                  </span>
                  <span className="mt-1 block truncate text-sm text-night/60 sm:text-[15px]">{r.text}</span>
                </span>
                {r.count > 0 && (
                  <span className="hidden shrink-0 text-right text-sm text-night/60 sm:block">
                    <span className="block font-wide text-xl font-semibold text-night">{r.count.toLocaleString("en-PK")}</span>
                    {r.unit}
                  </span>
                )}
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                    active === i ? "lg:bg-brand-500 lg:text-white" : "lg:bg-transparent"
                  } bg-night/5 text-night group-hover:bg-brand-500 group-hover:text-white group-focus-visible:bg-brand-500 group-focus-visible:text-white`}
                >
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop: bari tasveer, active row ke sath badalti hai */}
        <div className="relative hidden overflow-hidden rounded-[28px] bg-stone lg:block" aria-hidden="true">
          {ROWS.map((r, i) => (
            <Image
              key={r.title}
              src={r.image}
              alt=""
              fill
              sizes="40vw"
              className={`object-cover transition-[opacity,transform] duration-700 ease-out ${active === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/80 to-transparent p-7 pt-24 text-white">
            <p className="font-wide text-2xl font-semibold">{ROWS[active].title}</p>
            {ROWS[active].count > 0 && (
              <p className="mt-1 text-sm text-white/75">
                {ROWS[active].count.toLocaleString("en-PK")} {ROWS[active].unit} listed right now
              </p>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}