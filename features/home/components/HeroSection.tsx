// FILE PATH: features/home/components/HeroSection.tsx   (REPLACE)
//
// Home hero = asli Islamabad 3D me (features/earth, Google Photorealistic 3D Tiles) jab
// NEXT_PUBLIC_GOOGLE_MAPS_KEY ho; warna free asli Islamabad (features/realmap: OpenStreetMap +
// satellite + pahar), aur woh bhi na chale to hamara banaya 3D shehar (features/city). Page khulte hi camera Margalla ki taraf se neeche aa kar
// boulevard ke sath Season Heights tak jata hai, phir shehar ke upar aahista chakkar lagata rehta hai.
// Text, search aur sab filters pehle jaisi jagah par (shehar ke upar). "Walk the city" se khud chalo:
// laptop par WASD + mouse, mobile par joystick. Season Heights, har society ka gate aur Lahore ka board
// click hote hain.
//
// Season Heights: "See floors" se har manzil (khali flat, floor plan), "Go inside a flat" se purana safar
// (HeroClassic) jis me "Back to the 3D city" button hai.
//
// Jab tak shehar load ho raha hai: Season Heights ki tasveer. Jis device par 3D nahi chal sakta (WebGL2
// nahi, purana phone, kam memory, data saver, reduce motion): purana hero (HeroClassic) bilkul pehle jaisa.
"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCube, faIdCard, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import HeroSearch from "@/features/search/components/HeroSearch";
import { HERO_RENDER } from "@/lib/constants/hero-media";
import { heroStats } from "@/lib/constants/home";
import CityStage, { cityCapable } from "@/features/city/components/CityStage";
import EarthStage from "@/features/earth/EarthStage";
import RealMapStage from "@/features/realmap/RealMapStage";
import HeroClassic from "./HeroClassic";

/** Google Map Tiles key (.env.local: NEXT_PUBLIC_GOOGLE_MAPS_KEY). Na ho to apna banaya 3D shehar. */
const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";

export default function HeroSection() {
  const [classic, setClassic] = useState(false);
  const [exploring, setExploring] = useState(false);
  /** Season Heights ke flat ke andar wala purana 3D safar (shehar se "Go inside a flat") */
  const [inside, setInside] = useState(false);
  /** earth = asli Islamabad (Google, key ho to), real = asli Islamabad free (OpenStreetMap + satellite),
   *  model = hamara Season Heights wala shehar (manzilen, flat ke andar) */
  const [view, setView] = useState<"earth" | "real" | "model">(GOOGLE_KEY ? "earth" : "real");
  /** Season Heights dekh kar kis view par wapas jana hai */
  const [back, setBack] = useState<"earth" | "real">(GOOGLE_KEY ? "earth" : "real");
  const [fromEarth, setFromEarth] = useState(false);

  if (classic) return <HeroClassic />;
  if (inside) return <HeroClassic onBackToCity={() => setInside(false)} />;

  // explore ke dauran text / search / neeche ki line chhup jati hain (shehar poora nazar aaye)
  const hide = `transition-opacity duration-500 ${exploring ? "pointer-events-none !opacity-0" : ""}`;

  return (
    <section
      // explore ke dauran hero menu (navbar) ke bhi upar: poori screen sirf shehar
      className={`relative isolate flex min-h-[calc(100svh/var(--z))] flex-col overflow-hidden bg-night text-white max-lg:bg-[#17151a] ${exploring ? "z-[1000]" : ""}`}
    >
      {/* Shehar: laptop par poori screen (text ke peeche), mobile / tablet par text ke neeche apna khana */}
      <div
        className={`relative order-2 flex-1 overflow-hidden lg:absolute lg:inset-0 lg:-z-20 ${exploring ? "max-lg:fixed max-lg:inset-0" : "min-h-[360px]"}`}
      >
        {/* Load hote waqt: Season Heights ki tasveer (wahi jagah jahan safar khatam hota hai) */}
        <picture>
          <source media="(max-width: 1023px)" srcSet={HERO_RENDER.mobile} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO_RENDER.desktop} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        {view === "earth" && (
          <EarthStage
            apiKey={GOOGLE_KEY}
            // Google tiles na aayen (key / billing / hadd poori): free wala asli Islamabad
            onFail={() => {
              setBack("real");
              setView("real");
            }}
            onExploreChange={setExploring}
            onSeasonHeights={() => {
              if (!cityCapable()) return setInside(true);
              setBack("earth");
              setFromEarth(true);
              setView("model");
            }}
          />
        )}
        {view === "real" && (
          <RealMapStage
            // free map bhi na chale (internet / device): hamara banaya shehar
            onFail={() => {
              setFromEarth(false);
              setView("model");
            }}
            onExploreChange={setExploring}
            onSeasonHeights={() => {
              if (!cityCapable()) return setInside(true);
              setBack("real");
              setFromEarth(true);
              setView("model");
            }}
          />
        )}
        {view === "model" && (
          <CityStage
            key={fromEarth ? "from-earth" : "home"}
            onUnsupported={() => setClassic(true)}
            onExploreChange={setExploring}
            onGoInside={() => {
              setExploring(false);
              setInside(true);
            }}
            startWithFloors={fromEarth}
            onBack={
              fromEarth
                ? () => {
                    setExploring(false);
                    setFromEarth(false);
                    setView(back);
                  }
                : undefined
            }
          />
        )}
        {!exploring && (
          <>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#17151a] to-transparent lg:hidden" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#17151a] to-transparent lg:hidden" />
          </>
        )}
      </div>

      {/* Laptop: text ke peeche halka andhera (shehar saaf) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(15,19,17,0.8)_0%,rgba(15,19,17,0.55)_28%,rgba(15,19,17,0.1)_46%,rgba(15,19,17,0)_54%)] lg:block ${hide}`}
      />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[22%] bg-gradient-to-t from-night/80 to-transparent lg:block ${hide}`} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-32 bg-gradient-to-b from-night/50 to-transparent lg:block" />

      {/* Text + search. Laptop par upar neeche se beech me, mobile par menu ke foran baad. Khud clicks nahi rokta. */}
      <div
        className={`pointer-events-none relative z-10 order-1 mx-auto flex w-full max-w-7xl flex-col px-4 pb-3 pt-[88px] sm:px-6 sm:pt-[104px] lg:flex-1 lg:justify-center lg:px-8 lg:pb-4 lg:pt-24 ${hide}`}
      >
        <div className="max-w-[450px] max-lg:max-w-xl">
          <p className="hero-fade inline-flex items-center gap-2 rounded-full border border-white/45 px-3 py-1 text-[12.5px] font-semibold text-white">
            <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3 text-brand-400" />
            Pakistan&apos;s trusted property portal
          </p>
          <h1 className="hero-fade mt-3 text-balance font-display text-[1.65rem] font-extrabold leading-[1.14] tracking-[-0.02em] [text-shadow:0_2px_24px_rgba(0,0,0,0.55)] sm:text-[2.1rem]">
            Buy, rent, sell or market property across Pakistan
          </h1>
          <p className="hero-fade mt-2.5 text-[14.5px] leading-relaxed text-white/90 [text-shadow:0_1px_14px_rgba(0,0,0,0.6)] sm:text-[15px]">
            Find homes, plots and shops, or post your own. Tour new projects in 3D, compare society payment plans and NOC status, find agents in your city, and advertise property.
          </p>
        </div>

        {/* Search + sab filters */}
        <div id="hero-search" className={`hero-fade mt-4 w-full max-w-[450px] scroll-mt-24 max-lg:max-w-xl ${exploring ? "" : "pointer-events-auto"}`}>
          <HeroSearch tone="dark" compact />
        </div>
      </div>

      {/* Neeche ki patli line */}
      <div className={`relative z-10 order-3 mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8 lg:pb-6 ${hide}`}>
        <div className="hero-fade flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-white/15 pt-3.5 text-[13px] text-white/75 sm:text-sm">
          <span className="hidden sm:inline">
            <strong className="font-semibold text-white">{heroStats.listings.toLocaleString("en-PK")}</strong> listings live
          </span>
          <span className="hidden sm:inline">
            <strong className="font-semibold text-white">{heroStats.forRent.toLocaleString("en-PK")}</strong> for rent
          </span>
          <span className="hidden items-center gap-2 md:inline-flex">
            <FontAwesomeIcon icon={faIdCard} className="h-3.5 w-3.5 text-brand-400" />
            ID-checked owners are labelled
          </span>
          <Link
            href={`/projects/${HERO_RENDER.projectSlug}`}
            className="pointer-events-auto inline-flex items-center gap-2 font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-brand-400 lg:ml-auto lg:mr-16"
          >
            <FontAwesomeIcon icon={faCube} className="h-3.5 w-3.5 text-brand-400" />
            Explore Season Heights in 3D
          </Link>
        </div>
      </div>
    </section>
  );
}