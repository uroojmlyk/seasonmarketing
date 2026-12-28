// FILE PATH: features/home/components/QuickStartSection.tsx   (REPLACE)
// "Start with what you need": 5 seedhe raaste (buy, rent, plots, commercial, new projects).
// Desktop: baayen bari list, daayen ek bari tasveer jo mouse / keyboard focus ke sath badalti hai.
// Har raaste ka apna nishan hai, taake bina parhe bhi pehchana jaye.
// Mobile: har row ke sath chhoti tasveer.
"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBuilding, faHouse, faKey, faMapLocationDot, faStore, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

const ROWS: { title: string; text: string; href: string; image: string; icon: IconDefinition; }[] = [
  { title: "Buy a home", text: "Houses, flats, portions and penthouses", href: "/properties?intent=buy&category=homes", image: "/images/house-2.jpg", icon: faHouse },
  { title: "Rent a home", text: "Monthly rentals, furnished or not", href: "/properties?intent=rent&category=homes", image: "/images/flat-3.jpg", icon: faKey },
  { title: "Buy a plot", text: "Residential and commercial plots in approved societies", href: "/properties?intent=buy&category=plots", image: "/images/plot-2.jpg", icon: faMapLocationDot },
  { title: "Commercial", text: "Shops, offices and whole buildings", href: "/properties?intent=buy&category=commercial", image: "/images/office-2.jpg", icon: faStore },
  { title: "New projects", text: "Book early and pay in instalments", href: "/properties?intent=project", image: "/images/islamabadhero.jpg", icon: faBuilding },
];

export default function QuickStartSection() {
  const [active, setActive] = useState(0);
  return (
    <Section tone="ivory">
      <SectionHeader title="Start with what you need" text="Pick one. You can choose the city, price and size next." />

      <div className={`${BODY_GAP} grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10`}>
        <ul
          className="min-w-0"
        >
          {ROWS.map((r, i) => (
            <li key={r.title} className="rv rv-left border-b border-night/10 last:border-b-0" style={{ "--i": i } as CSSProperties}>
              <Link
                href={r.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group relative flex items-center gap-4 rounded-2xl py-3 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:px-4 lg:py-3.5"
              >
                {/* Active row ke peeche halka orange */}
                <span aria-hidden="true" className={`absolute inset-0 hidden rounded-xl bg-brand-50 transition-opacity duration-300 lg:block ${active === i ? "opacity-100" : "opacity-0"}`} />
                <span className="relative hidden h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-ink text-white lg:flex">
                  <FontAwesomeIcon icon={r.icon} className="h-5 w-5" />
                </span>
                {/* Mobile thumbnail */}
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone lg:hidden">
                  <Image src={r.image} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span
                    className="block font-wide text-[1.3rem] font-semibold leading-tight text-night sm:text-2xl lg:text-[1.65rem]"
                  >
                    {r.title}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-night/70 sm:text-[15px]">{r.text}</span>
                </span>
                <span
                  className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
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
        <div className="relative hidden overflow-hidden rv rv-unveil rounded-xl bg-stone lg:block" aria-hidden="true">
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
          </div>
        </div>
      </div>
    </Section>
  );
}