// FILE PATH: features/home/components/HeroSection.tsx   (REPLACE)
//
// TEZ KHULNA: page par pehle sirf tasveer, title aur search aate hain. 3D (3 MB se zyada) baad me:
// - Laptop: page poora khul jane ke baad khud shuru.
// - Mobile / tablet: khud NAHI chalta. "See Season Heights in 3D" dabane par poori screen par khulta hai.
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

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCube, faIdCard, faXmark } from "@fortawesome/free-solid-svg-icons";
import HeroSearch from "@/features/search/components/HeroSearch";
import { HERO_RENDER } from "@/lib/constants/hero-media";
import { cityCapable } from "@/features/city/capable";

// 3D ke sab hisse alag: jab zaroorat ho tabhi download
const CityStage = dynamic(() => import("@/features/city/components/CityStage"), { ssr: false });
const EarthStage = dynamic(() => import("@/features/earth/EarthStage"), { ssr: false });
const RealMapStage = dynamic(() => import("@/features/realmap/RealMapStage"), { ssr: false });
const HeroClassic = dynamic(() => import("./HeroClassic"), { ssr: false });

/** Google Map Tiles key (.env.local: NEXT_PUBLIC_GOOGLE_MAPS_KEY). Na ho to apna banaya 3D shehar. */
const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";

export default function HeroSection() {
  const [classic, setClassic] = useState(false);
  const [exploring, setExploring] = useState(false);
  /** Season Heights ke flat ke andar wala purana 3D safar (shehar se "Go inside a flat") */
  const [inside, setInside] = useState(false);
  /** earth = asli Islamabad (Google, key ho to), real = asli Islamabad free (OpenStreetMap + satellite),
   *  model = hamara Season Heights wala shehar (manzilen, flat ke andar) */
  const [view, setView] = useState<"earth" | "real" | "model">(GOOGLE_KEY ? "earth" : "model");
  /** Season Heights dekh kar kis view par wapas jana hai */
  const [back, setBack] = useState<"earth" | "real">("earth");
  const [fromEarth, setFromEarth] = useState(false);
  /** 3D shuru karna hai? laptop par page khulne ke baad, mobile par button se */
  const [on3d, setOn3d] = useState(false);
  /** Mobile: 3D poori screen par khula hai */
  const [phone3d, setPhone3d] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    let idle = 0;
    const start = () => {
      idle = window.setTimeout(() => setOn3d(true), 600);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(idle);
      window.removeEventListener("load", start);
    };
  }, []);

  // Mobile par 3D khula ho to peeche ka page na hile
  useEffect(() => {
    if (!phone3d) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phone3d]);

  const openPhone3d = () => {
    // Kamzor phone: 3D ki jagah project ka page
    if (!cityCapable()) return router.push(`/projects/${HERO_RENDER.projectSlug}`);
    setPhone3d(true);
    setOn3d(true);
  };
  const closePhone3d = () => {
    setPhone3d(false);
    setOn3d(false);
    setExploring(false);
  };

  if (classic) return <HeroClassic />;
  if (inside) return <HeroClassic onBackToCity={() => setInside(false)} />;

  // explore ke dauran text / search / neeche ki line chhup jati hain (shehar poora nazar aaye)
  const hide = `transition-opacity duration-500 ${exploring ? "pointer-events-none !opacity-0" : ""}`;

  return (
    <section
      // explore ke dauran hero menu (navbar) ke bhi upar: poori screen sirf shehar
      className={`relative isolate flex flex-col overflow-hidden bg-ink text-white max-lg:min-h-[calc(100svh-54px)] lg:min-h-[calc(100svh/var(--z))] ${exploring || phone3d ? "z-[1000]" : ""}`}
    >
      {/* Tasveer foran, 3D us ke upar baad me. Mobile par bhi poore hero ke peeche. */}
      <div className={phone3d ? "fixed inset-0 z-20 overflow-hidden bg-ink" : "absolute inset-0 -z-20 overflow-hidden"}>
        <picture>
          <source media="(max-width: 1023px)" srcSet={HERO_RENDER.mobile} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO_RENDER.desktop} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        {on3d && view === "earth" && (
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
        {on3d && view === "real" && (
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
        {on3d && view === "model" && (
          <CityStage
            key={fromEarth ? "from-earth" : "home"}
            onUnsupported={() => (phone3d ? router.push(`/projects/${HERO_RENDER.projectSlug}`) : setClassic(true))}
            onExploreChange={setExploring}
            onGoInside={() => {
              setExploring(false);
              setPhone3d(false);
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
        {phone3d && (
          <button
            type="button"
            onClick={closePhone3d}
            className="absolute right-3 top-3 z-40 flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-bold text-ink shadow-lg lg:hidden"
          >
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
            Close
          </button>
        )}
      </div>

      {/* Mobile: tasveer ke upar andhera taake likha hua saaf parha jaye */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,10,10,0.82)_0%,rgba(10,10,10,0.62)_55%,rgba(10,10,10,0.88)_100%)] lg:hidden" />
      {/* Laptop: text ke peeche halka andhera (shehar saaf) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(15,19,17,0.8)_0%,rgba(15,19,17,0.55)_28%,rgba(15,19,17,0.1)_46%,rgba(15,19,17,0)_54%)] lg:block ${hide}`}
      />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[22%] bg-gradient-to-t from-night/80 to-transparent lg:block ${hide}`} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-32 bg-gradient-to-b from-night/50 to-transparent lg:block" />

      {/* Text + search. Khud clicks nahi rokta (laptop par peeche 3D hai). */}
      <div
        className={`pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-24 pt-24 sm:px-6 lg:px-8 lg:pb-4 lg:pt-24 ${hide}`}
      >
        <div className="max-w-xl lg:max-w-[470px]">
          <h1 className="text-balance font-display text-[2rem] font-extrabold leading-[1.15] tracking-[-0.02em] sm:text-[2.6rem] lg:text-[2.5rem]">
            Buy, rent, sell or market <span className="text-brand-500">property across Pakistan</span>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-white/90 sm:text-base">
            Find homes, plots and shops, or post your own for free.
          </p>
        </div>

        {/* Search + sab filters */}
        <div id="hero-search" className={`mt-6 w-full max-w-xl scroll-mt-24 lg:max-w-[470px] ${exploring ? "" : "pointer-events-auto"}`}>
          <HeroSearch tone="dark" compact />
        </div>

        {/* Mobile: 3D apni marzi se */}
        <button
          type="button"
          onClick={openPhone3d}
          className="pointer-events-auto mt-4 flex h-14 w-full max-w-xl items-center gap-3 rounded-2xl bg-white/10 px-4 text-left ring-1 ring-white/25 backdrop-blur-sm lg:hidden"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500">
            <FontAwesomeIcon icon={faCube} className="h-4 w-4" />
          </span>
          <span className="flex-1 text-[15px] font-bold">See Season Heights in 3D</span>
          <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 text-brand-400" />
        </button>
      </div>

      {/* Neeche ki patli line */}
      <div className={`relative z-10 mx-auto hidden w-full max-w-7xl px-8 pb-6 lg:block ${hide}`}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-white/15 pt-3.5 text-[13px] text-white/75 sm:text-sm">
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