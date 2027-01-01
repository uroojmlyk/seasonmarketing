// FILE PATH: features/search/components/IntentPage.tsx   (REPLACE)
// Buy aur Rent dono pages isi se. Har page apni tasveerein, qismein aur budget khud deta hai:
// 1) Bari baat + poori search patti   2) Qismein: 4 khari tasveerein (dabao to wahi listings)
// 3) Budget: ek kaali patti me button, dabao to us budget ki listings   4) Nayi listings   5) Safety
import Image from "next/image";
import Link from "next/link";
import { h2 } from "@/components/ui/PageKit";
import HeroSearch from "@/features/search/components/HeroSearch";
import PropertyCard from "@/features/properties/components/PropertyCard";
import { properties } from "@/lib/constants/home";

export interface IntentPageProps {
  intent: "buy" | "rent";
  title: string;
  text: string;
  image: string;
  position?: string;
  types: { label: string; href: string; image: string }[];
  budgetTitle: string;
  /** min / max PKR me. Dono me se ek khali ho sakta hai */
  budgets: { label: string; min?: number; max?: number }[];
  listTitle: string;
  safeTitle: string;
  safeText: string;
}

export default function IntentPage({ intent, title, text, image, position = "50% 50%", types, budgetTitle, budgets, listTitle, safeTitle, safeText }: IntentPageProps) {
  const budgetHref = (b: { min?: number; max?: number }) => {
    const p = new URLSearchParams({ intent });
    if (b.min) p.set("minPrice", String(b.min));
    if (b.max) p.set("maxPrice", String(b.max));
    return `/properties?${p}`;
  };
  return (
    <div className="bg-[#f1f0ee] text-ink">
      <header className="relative isolate bg-ink text-white">
        <Image src={image} alt="" fill priority sizes="100vw" style={{ objectPosition: position }} className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,13,0.78)_0%,rgba(8,9,13,0.42)_45%,rgba(8,9,13,0.8)_100%)]" />
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-8 pt-[94px] sm:px-6 lg:gap-10 lg:px-8 lg:pb-12 lg:pt-[140px]">
          <div>
            <h1 className="font-wide text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[3.25rem]">{title}</h1>
            <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-white/95 lg:text-[18px]">{text}</p>
          </div>
          <HeroSearch defaultTab={intent} />
        </div>
      </header>

      {/* ---------- Qismein ---------- */}
      <nav aria-label="Property types" className="mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8 lg:pt-5">
        <ul className="grid grid-cols-2 gap-1.5 lg:flex lg:h-[300px] lg:gap-2">
          {types.map((t) => (
            <li key={t.label} className="h-[150px] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.3,1)] sm:h-[220px] lg:h-full lg:flex-1 lg:hover:flex-[1.7]">
              <Link href={t.href} prefetch={false} className="relative isolate block h-full overflow-hidden rounded-xl bg-ink text-white outline-none focus-visible:ring-4 focus-visible:ring-brand-500">
                <Image src={t.image} alt="" fill sizes="(min-width:1024px) 32vw, 50vw" className="-z-20 object-cover" />
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,9,13,0.82),rgba(8,9,13,0)_58%)]" />
                <span className="absolute bottom-4 left-4 right-3 text-[17px] font-bold leading-tight sm:text-[20px] lg:bottom-5 lg:left-5 lg:whitespace-nowrap lg:text-[22px]">{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* ---------- Budget ---------- */}
      <section className="mt-8 bg-ink text-white lg:mt-12">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="shrink-0">
            <h2 className={h2}>{budgetTitle}</h2>
            <p className="mt-1 text-[16px] text-white/90">Tap your budget to see only what fits it.</p>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-2 lg:flex">
            {budgets.map((b) => (
              <li key={b.label} className="lg:flex-1">
                <Link href={budgetHref(b)} prefetch={false} className="flex h-12 items-center justify-center whitespace-nowrap rounded-xl bg-white/10 px-3 text-[15px] font-bold ring-1 ring-inset ring-white/30 transition-colors hover:bg-brand-500 hover:ring-brand-500 lg:px-5 lg:text-[16px]">
                  {b.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Nayi listings ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex items-end justify-between gap-6">
          <h2 className="font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">{listTitle}</h2>
          <Link href={`/properties?intent=${intent}`} className="shrink-0 text-[16px] font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-700">
            See all
          </Link>
        </div>
        <div className="mt-5 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:mt-7 lg:grid-cols-3">
          {properties
            .filter((p) => p.intent === intent)
            .map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
        </div>
      </section>

      {/* ---------- Safety ---------- */}
      <section className="bg-brand-500 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 lg:py-10">
          <div>
            <h2 className="font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">{safeTitle}</h2>
            <p className="mt-1 text-[16px] font-medium lg:text-[17px]">{safeText}</p>
          </div>
          <Link href="/help" className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-white px-6 text-[16px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
            How to stay safe
          </Link>
        </div>
      </section>
    </div>
  );
}