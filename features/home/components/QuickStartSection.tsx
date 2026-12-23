// FILE PATH: features/home/components/QuickStartSection.tsx   (REPLACE)
// "Start with what you need": 5 seedhe raaste (buy, rent, plots, commercial, new projects).
// Desktop: baayen bari list, daayen ek bari tasveer jo mouse / keyboard focus ke sath badalti hai.
// Jab tak mouse na aaye list khud ek ek karke chalti hai (har 2.6 second), taake section zinda lage.
// Har raaste ka apna rang aur nishan hai, taake bina parhe bhi pehchana jaye.
// Mobile: har row ke sath chhoti tasveer. Ginti asli listings data se banti hai.
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBuilding, faHouse, faKey, faMapLocationDot, faStore, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { allProperties, projects } from "@/lib/constants/data";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

const count = (intent: "buy" | "rent", category?: string) =>
  allProperties.filter((p) => p.intent === intent && (!category || p.category === category)).length;

const ROWS: { title: string; text: string; href: string; count: number; unit: string; image: string; icon: IconDefinition; color: string }[] = [
  { title: "Buy a home", text: "Houses, flats, portions and penthouses", href: "/properties?intent=buy&category=homes", count: count("buy", "homes"), unit: "homes", image: "/images/house-2.jpg", icon: faHouse, color: "#d95700" },
  { title: "Rent a home", text: "Monthly rentals, furnished or not", href: "/properties?intent=rent&category=homes", count: count("rent", "homes"), unit: "rentals", image: "/images/flat-3.jpg", icon: faKey, color: "#7a3f74" },
  { title: "Buy a plot", text: "Residential and commercial plots in approved societies", href: "/properties?intent=buy&category=plots", count: count("buy", "plots"), unit: "plots", image: "/images/plot-2.jpg", icon: faMapLocationDot, color: "#1f7a5a" },
  { title: "Commercial", text: "Shops, offices and whole buildings", href: "/properties?intent=buy&category=commercial", count: count("buy", "commercial") + count("rent", "commercial"), unit: "listings", image: "/images/office-2.jpg", icon: faStore, color: "#1d6a86" },
  { title: "New projects", text: "Book early and pay in instalments", href: "/properties?intent=project", count: projects.length, unit: "projects", image: "/images/islamabadhero.jpg", icon: faBuilding, color: "#a8342a" },
];

export default function QuickStartSection() {
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const heldRef = useRef(false);

  // Khud chalna: sirf laptop par, screen par ho, aur mouse / keyboard list par na ho
  useEffect(() => {
    if (!window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.3 });
    if (boxRef.current) io.observe(boxRef.current);
    const iv = setInterval(() => {
      if (seen && !heldRef.current && !document.hidden) setActive((a) => (a + 1) % ROWS.length);
    }, 2600);
    return () => {
      io.disconnect();
      clearInterval(iv);
    };
  }, []);

  return (
    <Section tone="ivory">
      <SectionHeader title="Start with what you need" text="One click takes you to matching listings. You can narrow it down by city, price and size after that." />

      <div ref={boxRef} className={`${BODY_GAP} grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10`}>
        <ul
          className="min-w-0"
          onMouseEnter={() => (heldRef.current = true)}
          onMouseLeave={() => (heldRef.current = false)}
          onFocus={() => (heldRef.current = true)}
          onBlur={() => (heldRef.current = false)}
        >
          {ROWS.map((r, i) => (
            <li key={r.title} className="rv rv-left border-b border-night/10 last:border-b-0" style={{ "--i": i } as CSSProperties}>
              <Link
                href={r.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group relative flex items-center gap-4 rounded-2xl py-3 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:px-4 lg:py-3.5"
              >
                {/* Active row ke peeche us ka apna halka rang */}
                <span aria-hidden="true" className="absolute inset-0 hidden rounded-2xl transition-opacity duration-500 lg:block" style={{ backgroundColor: r.color, opacity: active === i ? 0.12 : 0 }} />
                <span className="relative hidden h-14 w-14 shrink-0 items-center justify-center rounded-xl text-white lg:flex" style={{ backgroundColor: r.color }}>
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
                {r.count > 0 && (
                  <span className="relative hidden shrink-0 text-right text-sm text-night/70 sm:block">
                    <span className="block font-wide text-xl font-semibold text-night">{r.count.toLocaleString("en-PK")}</span>
                    {r.unit}
                  </span>
                )}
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
        <div className="relative hidden overflow-hidden rv rv-unveil rounded-[24px] bg-stone lg:block" aria-hidden="true">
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