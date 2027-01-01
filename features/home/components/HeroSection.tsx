// FILE PATH: features/home/components/HeroSection.tsx   (REPLACE)
// Home hero: page khulte hi, bina kuch dabaye, Season Heights ki sair chalti hai (bahar, darwaza, lobby, har manzil, chhat).
// Baayen: chhoti patti, headline, sheeshe wala search, phir 3D ke teen raaste. Sheesha = components/ui/glass.css
"use client";

import { useCallback, useState } from "react";
import "@/components/ui/glass.css";
import { glassMove } from "@/components/ui/glass";
import HeroSearch from "@/features/search/components/HeroSearch";
import Explorer, { type Tab } from "@/features/isb/Explorer";

const VISITS: { tab: Tab; label: string }[] = [
  { tab: "tower", label: "Every floor" },
  { tab: "walk", label: "Walk outside" },
  { tab: "city", label: "Islamabad city" },
];

export default function HeroSection() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("tower");
  const [day, setDay] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const start = (t: Tab) => {
    setTab(t);
    setOpen(true);
  };

  return (
    <section className={`relative isolate flex min-h-[calc(100svh-54px)] flex-col overflow-hidden lg:justify-center bg-ink text-white lg:min-h-[calc(100svh/var(--z))] ${open ? "z-[1000]" : ""}`}>
      <Explorer open={open} tab={tab} onTab={setTab} onClose={close} day={day} onDay={setDay} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(6,8,14,0.82)_0%,rgba(6,8,14,0.7)_56%,rgba(6,8,14,0)_82%)] lg:bg-[linear-gradient(to_bottom,rgba(6,8,14,0.5)_0%,rgba(6,8,14,0)_18%),linear-gradient(to_right,rgba(6,8,14,0.82)_0%,rgba(6,8,14,0.62)_28%,rgba(6,8,14,0.14)_48%,rgba(6,8,14,0)_58%)]" />

      <div inert={open} className="mx-auto w-full max-w-7xl px-4 pb-[150px] pt-[clamp(84px,11.5svh,112px)] sm:px-6 lg:px-8 lg:pb-6 lg:pt-[96px]">
        <div className="lg:max-w-[440px]">
          <p onPointerMove={glassMove} className="glass hero-fade inline-block rounded-full px-3.5 py-1.5 text-[13px] font-semibold">
            Pakistan&apos;s trusted property portal
          </p>
          <h1 className="mt-3.5 font-wide text-[clamp(1.75rem,min(3.1vw,5.8svh),2.85rem)] leading-[1.1]">
            <span className="hero-line">
              <span>Buy, rent, sell or</span>
            </span>
            <span className="hero-line">
              <span>
                market <span className="text-brand-500">property</span>
              </span>
            </span>
            <span className="hero-line">
              <span className="text-brand-500">across Pakistan</span>
            </span>
          </h1>

          <div id="hero-search" className="hero-fade mt-5 scroll-mt-24 lg:mt-6">
            <HeroSearch stacked />
          </div>

          <ul className="hero-fade mt-4 flex flex-wrap gap-1.5">
            {VISITS.map((v) => (
              <li key={v.tab}>
                <button type="button" onClick={() => start(v.tab)} onPointerMove={glassMove} className="glass glass-btn rounded-full px-3.5 py-2 text-[13.5px] font-semibold">
                  {v.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}