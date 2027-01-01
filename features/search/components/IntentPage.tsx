// FILE PATH: features/search/components/IntentPage.tsx   (NEW)
// Buy aur Rent dono pages isi se. Har page apni tasveerein, qismein aur budget khud deta hai:
// 1) Bari baat + poori search patti   2) Qismein: 4 khari tasveerein (dabao to wahi listings)
// 3) Budget: bare lafzon me raqam, dabao to us budget ki listings   4) Nayi listings   5) Safety
import Image from "next/image";
import Link from "next/link";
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
    <div className="bg-white">
      <header className="relative isolate bg-ink text-white">
        <Image src={image} alt="" fill priority sizes="100vw" style={{ objectPosition: position }} className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,13,0.78)_0%,rgba(8,9,13,0.42)_45%,rgba(8,9,13,0.8)_100%)]" />
        <div className="mx-auto flex min-h-[calc(78svh/var(--z))] max-w-7xl flex-col justify-between gap-12 px-4 pb-10 pt-[112px] sm:px-6 lg:px-8 lg:pb-14 lg:pt-[150px]">
          <div>
            <h1 className="max-w-5xl font-wide text-[clamp(3rem,8.6vw,7.5rem)] leading-[0.92]">{title}</h1>
            <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-white/90 lg:text-[21px]">{text}</p>
          </div>
          <HeroSearch defaultTab={intent} />
        </div>
      </header>

      {/* ---------- Qismein ---------- */}
      <nav aria-label="Property types" className="mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8 lg:pt-5">
        <ul className="grid grid-cols-2 gap-1.5 lg:flex lg:h-[460px] lg:gap-2">
          {types.map((t) => (
            <li key={t.label} className="h-[210px] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.3,1)] sm:h-[280px] lg:h-full lg:flex-1 lg:hover:flex-[1.7]">
              <Link href={t.href} prefetch={false} className="relative isolate block h-full overflow-hidden rounded-xl bg-ink text-white outline-none focus-visible:ring-4 focus-visible:ring-brand-500">
                <Image src={t.image} alt="" fill sizes="(min-width:1024px) 32vw, 50vw" className="-z-20 object-cover" />
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,9,13,0.82),rgba(8,9,13,0)_58%)]" />
                <span className="absolute bottom-4 left-4 right-3 font-wide text-[1.375rem] leading-tight sm:text-[1.75rem] lg:bottom-6 lg:left-6 lg:whitespace-nowrap lg:text-[2rem]">{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* ---------- Budget ---------- */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-8 lg:py-32">
        <div>
          <h2 className="font-wide text-[2.5rem] leading-[1.02] text-ink lg:text-[4rem]">{budgetTitle}</h2>
          <p className="mt-4 text-[17px] text-neutral-800 lg:text-[19px]">Tap your budget to see only what fits it.</p>
        </div>
        <ul className="border-t-2 border-ink">
          {budgets.map((b) => (
            <li key={b.label} className="border-b border-neutral-300">
              <Link href={budgetHref(b)} prefetch={false} className="block py-4 font-wide text-[1.625rem] leading-tight text-ink transition-[color,padding] duration-300 hover:pl-3 hover:text-brand-700 sm:text-[2rem] lg:py-5 lg:text-[2.5rem]">
                {b.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Nayi listings ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-32">
        <div className="flex items-end justify-between gap-6">
          <h2 className="font-wide text-[2.5rem] leading-[1.02] text-ink lg:text-[4rem]">{listTitle}</h2>
          <Link href={`/properties?intent=${intent}`} className="shrink-0 pb-1.5 text-[17px] font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-700">
            See all
          </Link>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-y-14">
          {properties
            .filter((p) => p.intent === intent)
            .map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
        </div>
      </section>

      {/* ---------- Safety ---------- */}
      <section className="bg-neutral-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-24">
          <div>
            <h2 className="font-wide text-[2.25rem] leading-[1.02] text-ink lg:text-[3.5rem]">{safeTitle}</h2>
            <p className="mt-3 text-[17px] text-neutral-800 lg:text-[19px]">{safeText}</p>
          </div>
          <Link href="/help" className="inline-flex h-14 shrink-0 items-center justify-center rounded-xl bg-ink px-8 text-[17px] font-bold text-white transition-colors hover:bg-brand-500">
            How to stay safe
          </Link>
        </div>
      </section>
    </div>
  );
}