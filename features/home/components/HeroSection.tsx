// FILE PATH: features/home/components/HeroSection.tsx   (REPLACE)
// Home hero: poori screen par 3D ghar (WebGL). Page khulte hi camera tour karti hai:
// Aerial > Exterior > Entrance > Living room > Kitchen > wapas bahar.
//
// Layout (har screen par 3D poore hero ke peeche):
// - Desktop: left me headline + search, ghar right me (camera view offset se).
// - Mobile / tablet: upar headline, beech me ghar, neeche search (angoothe ki pahunch me).
// Search shuru se nazar aata hai, tour ke dauran bhi (user ko intezar nahi karna padta).
// "Skip tour" aur "Replay tour" buttons. Hero screen se bahar ho to 3D ruk jata hai.
// WebGL na chale ya "reduce motion" on ho to photo dikhti hai.
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faFileContract, faForwardStep, faPlay, faShieldHalved, faUserCheck } from "@fortawesome/free-solid-svg-icons";
import HeroSearch from "@/features/search/components/HeroSearch";
import type { HomeScene } from "@/features/home/three/homeScene";

const STOP_LABELS = ["Aerial view", "Exterior", "Entrance", "Inside", "Living room", "Kitchen and dining", "Back outside"];
const SEEN_KEY = "sm-home-tour-seen";

type Mode = "loading" | "tour" | "ready" | "fallback";

const POINTS = [
  { icon: faUserCheck, text: "Owner CNIC checked" },
  { icon: faFileContract, text: "Papers verified" },
  { icon: faShieldHalved, text: "No hidden charges" },
];

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HomeScene | null>(null);

  const [mode, setMode] = useState<Mode>("loading");
  const [fullTour, setFullTour] = useState(false);
  const [stop, setStop] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMode("fallback");
      return;
    }

    let cancelled = false;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* private mode */
    }
    const compact = window.matchMedia("(max-width: 1023px)").matches;

    // 3D foran load (alag chunk me, main bundle halka rehta hai)
    const handle = window.setTimeout(async () => {
      try {
        const { createHomeScene } = await import("@/features/home/three/homeScene");
        if (cancelled) return;
        const scene = createHomeScene(canvas, {
          fullTour: !seen,
          compact,
          onStop: (i) => setStop(i),
          onProgress: (p) => setProgress(p),
          onDone: () => {
            setMode("ready");
            try {
              sessionStorage.setItem(SEEN_KEY, "1");
            } catch {
              /* ignore */
            }
          },
        });
        sceneRef.current = scene;
        setFullTour(!seen);
        setMode("tour");
      } catch {
        if (!cancelled) setMode("fallback");
      }
    }, 0);

    const onResize = () => sceneRef.current?.resize();
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const io = new IntersectionObserver(([entry]) => sceneRef.current?.setActive(entry.isIntersecting && !document.hidden), { threshold: 0.02 });
    io.observe(canvas);
    const onVisibility = () => sceneRef.current?.setActive(!document.hidden && canvas.getBoundingClientRect().bottom > 0);

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearTimeout(handle);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const touring = mode === "tour" && fullTour;

  const replay = () => {
    if (!sceneRef.current) return;
    setFullTour(true);
    setStop(0);
    setProgress(0);
    setMode("tour");
    sceneRef.current.setActive(true);
    sceneRef.current.replay();
  };

  // Tour controls (mobile par search ke upar, desktop par ghar ke neeche)
  const controls = touring ? (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-full bg-black/60 py-1.5 pl-4 pr-1.5 ring-1 ring-white/15 backdrop-blur-md">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-400">3D home tour</p>
        <p className="truncate text-sm font-semibold text-white" aria-live="polite">
          {STOP_LABELS[stop]}
        </p>
        <div className="mt-1 h-0.5 w-full overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => sceneRef.current?.skip()}
        className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-ink hover:bg-neutral-100"
      >
        <FontAwesomeIcon icon={faForwardStep} className="h-3 w-3" />
        Skip
      </button>
    </div>
  ) : mode === "ready" ? (
    <button
      type="button"
      onClick={replay}
      className="inline-flex h-10 items-center gap-2.5 rounded-full bg-black/55 pl-1.5 pr-4 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-black/75"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500">
        <FontAwesomeIcon icon={faPlay} className="h-2.5 w-2.5" />
      </span>
      Watch 3D home tour
    </button>
  ) : null;

  return (
    <section
      className="relative isolate h-[calc(100svh/var(--z))] max-h-[1000px] min-h-[640px] overflow-hidden bg-ink text-white lg:h-auto lg:max-h-none lg:min-h-[calc(100svh/var(--z))]"
      aria-label="Season Marketing: find verified property in Pakistan"
    >
      {/* ---------- 3D: poore hero ke peeche ---------- */}
      <div className="absolute inset-0">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,#4f6f96_0%,#b98f86_55%,#e9aa78_100%)]" />
        {mode === "fallback" && <Image src="/images/house-2.jpg" alt="" fill priority sizes="100vw" className="object-cover" />}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${mode === "tour" || mode === "ready" ? "opacity-100" : "opacity-0"}`}
        />
        {/* Text ke liye andhera: mobile upar + neeche, desktop left */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.82)_0%,rgba(10,10,10,0.45)_24%,transparent_40%,transparent_58%,rgba(10,10,10,0.7)_76%,rgba(10,10,10,0.92)_100%)] lg:hidden" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(10,10,10,0.9)_0%,rgba(10,10,10,0.72)_30%,rgba(10,10,10,0.15)_52%,transparent_65%),linear-gradient(180deg,rgba(10,10,10,0.6)_0%,transparent_18%)] lg:block"
        />
      </div>

      {/* ---------- Content ---------- */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-4 pb-4 pt-[88px] sm:px-6 sm:pb-6 sm:pt-[108px] lg:h-auto lg:min-h-[calc(100svh/var(--z))] lg:justify-center lg:px-8 lg:pb-24 lg:pt-[112px] lg:[@media(max-height:760px)]:pb-20 lg:[@media(max-height:760px)]:pt-[100px] lg:[@media(max-height:660px)]:pb-[72px]">
        <div className="lg:max-w-[580px]">
          <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur sm:text-[13px]">
            <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 text-brand-400" />
            Every listing checked by our team
          </p>
          <h1 className="mt-3 font-display text-[2.125rem] font-extrabold leading-[1.04] tracking-[-0.025em] [text-shadow:0_2px_20px_rgba(0,0,0,0.35)] sm:mt-4 sm:text-5xl lg:text-[3.5rem] lg:[@media(max-height:760px)]:mt-3 lg:[@media(max-height:760px)]:text-[2.75rem]">
            Find a home you can <span className="text-brand-500">trust.</span>
          </h1>
          <p className="mt-3 hidden max-w-md text-base font-medium leading-relaxed text-white/90 sm:block lg:mt-4 lg:text-lg lg:[@media(max-height:760px)]:mt-2.5 lg:[@media(max-height:760px)]:text-base lg:[@media(max-height:660px)]:hidden">
            Houses, flats, plots and shops across Pakistan. Owners and papers are verified before any listing goes live.
          </p>
        </div>

        {/* Mobile: beech ki khali jagah me ghar nazar aata hai */}
        <div className="flex-1 lg:hidden" />

        {/* Mobile / tablet: tour controls search ke upar */}
        {controls && <div className="mb-3 flex justify-center lg:hidden">{controls}</div>}

        <div id="hero-search" className="w-full scroll-mt-24 sm:mx-auto sm:max-w-xl lg:mx-0 lg:mt-8 lg:max-w-[580px] lg:[@media(max-height:760px)]:mt-5">
          <HeroSearch />
          <ul className="mt-5 hidden flex-wrap lg:[@media(max-height:760px)]:mt-3.5 gap-x-5 gap-y-2 text-sm font-semibold text-white/90 lg:flex">
            {POINTS.map((p) => (
              <li key={p.text} className="inline-flex items-center gap-2">
                <FontAwesomeIcon icon={p.icon} className="h-3.5 w-3.5 text-brand-400" />
                {p.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Desktop: tour controls ghar ke neeche */}
      {controls && <div className="absolute bottom-8 left-[66%] lg:[@media(max-height:760px)]:bottom-5 z-10 hidden w-[380px] -translate-x-1/2 justify-center lg:flex">{controls}</div>}
    </section>
  );
}