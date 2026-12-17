// FILE PATH: features/home/components/HomeTour.tsx   (NEW)
// "How to search" 3D home tour.
// Scroll karne par camera ek ghar ke andar darwaze se darwaze aage barhti hai
// (Exterior > Living > Kitchen > Bedroom). Har kamre par ek step samjhaya jata hai:
// 1 Buy/Rent + city, 2 type + budget + filters, 3 map, 4 verified owner se baat.
// Sirf CSS 3D transforms (koi library nahi), scroll par requestAnimationFrame.
// prefers-reduced-motion par seedhi 4 cards ki list.
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faChevronDown,
  faLocationDot,
  faMagnifyingGlass,
  faMapLocationDot,
  faPhone,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";

/* ---------- mini UI pieces (asli search jaise dikhte hain) ---------- */

function Pill({ children, dark, accent }: { children: ReactNode; dark?: boolean; accent?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold shadow-xl ${
        accent ? "bg-brand-500 text-white" : dark ? "bg-ink text-white" : "bg-white text-ink"
      }`}
    >
      {children}
    </span>
  );
}

function FakeSelect({ label, value }: { label: string; value: string }) {
  return (
    <span className="block w-44 rounded-xl bg-white px-4 py-2.5 text-left shadow-xl">
      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{label}</span>
      <span className="mt-0.5 flex items-center justify-between text-sm font-semibold text-ink">
        {value}
        <FontAwesomeIcon icon={faChevronDown} className="h-2.5 w-2.5 text-neutral-400" />
      </span>
    </span>
  );
}

function PricePin({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={`relative inline-block rounded-full border-2 px-3 py-1 text-sm font-extrabold shadow-xl after:absolute after:left-1/2 after:top-full after:h-2 after:w-2 after:-translate-x-1/2 after:-translate-y-1 after:rotate-45 after:border-b-2 after:border-r-2 ${
        active ? "border-white bg-brand-500 text-white after:border-white after:bg-brand-500" : "border-ink bg-white text-ink after:border-ink after:bg-white"
      }`}
    >
      {children}
    </span>
  );
}

/* ---------- steps ---------- */

const STEPS: {
  room: string;
  src: string;
  title: string;
  text: string;
  where: string;
  ui: ReactNode;
}[] = [
  {
    room: "Exterior",
    src: "/images/house-2.jpg",
    title: "Start with Buy or Rent, then pick a city",
    text: "At the top of the search box choose Buy or Rent. Then choose your city and type a society or area if you know it.",
    where: "Search box, fields 1 and 2",
    ui: (
      <div className="flex flex-col items-start gap-3">
        <span className="inline-flex rounded-full bg-white p-1 shadow-xl">
          <span className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white">Buy</span>
          <span className="px-4 py-1.5 text-sm font-semibold text-neutral-500">Rent</span>
        </span>
        <FakeSelect label="1 City" value="Lahore" />
        <FakeSelect label="2 Area" value="DHA Phase 6" />
      </div>
    ),
  },
  {
    room: "Living room",
    src: "/images/penthouse-1.jpg",
    title: "Choose the type and your budget",
    text: "Pick house, flat, plot or shop and set a budget. Need bedrooms, size or parking? Open More filters.",
    where: "Search box, fields 3 and 4, then More filters",
    ui: (
      <div className="flex flex-col items-start gap-3">
        <FakeSelect label="3 Type" value="House" />
        <FakeSelect label="4 Budget" value="Up to 5 Crore" />
        <Pill dark>
          <FontAwesomeIcon icon={faSliders} className="h-3.5 w-3.5 text-brand-400" /> More filters
          <span className="rounded-full bg-brand-500 px-1.5 text-[11px] font-bold">2</span>
        </Pill>
      </div>
    ),
  },
  {
    room: "Kitchen and dining",
    src: "/images/flat-3.jpg",
    title: "See every home on the map",
    text: "Press Search on map. Click a city, then an area, then a price pin to open that home. The list beside it shows only what is on screen.",
    where: "Search on map, next to Buy and Rent",
    ui: (
      <div className="relative h-44 w-56">
        <span className="absolute left-2 top-4">
          <PricePin>2.1 Cr</PricePin>
        </span>
        <span className="absolute right-0 top-14">
          <PricePin active>4.5 Cr</PricePin>
        </span>
        <span className="absolute bottom-6 left-10">
          <PricePin>85K</PricePin>
        </span>
      </div>
    ),
  },
  {
    room: "Bedroom",
    src: "/images/flat-1.jpg",
    title: "Talk to a verified owner",
    text: "Open a listing and look for the Verified badge. Our team has checked the owner's CNIC and ownership papers. Then call or WhatsApp them directly.",
    where: "On every listing page",
    ui: (
      <div className="flex flex-col items-start gap-3">
        <Pill>
          <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 text-emerald-600" /> Verified listing
        </Pill>
        <Pill accent>
          <FontAwesomeIcon icon={faPhone} className="h-3.5 w-3.5" /> Contact owner
        </Pill>
      </div>
    ),
  },
];

const DEPTH = 1100; // do kamron ke darmiyan doori (px)

export default function HomeTour() {
  const sectionRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const roomRefs = useRef<(HTMLDivElement | null)[]>([]);
  const uiRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    let lastActive = -1;

    const update = () => {
      frame = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
      // Har kamre par thoda ruko, phir agle darwaze tak chalo (plateau + smoothstep)
      const raw = p * (STEPS.length - 1);
      const base = Math.min(Math.floor(raw), STEPS.length - 2);
      const g = Math.min(1, Math.max(0, (raw - base - 0.3) / 0.4));
      const t = base + g * g * (3 - 2 * g);

      // Camera aage, halki si ghoom (3D feel)
      if (worldRef.current) {
        const sway = Math.sin(t * Math.PI) * 5;
        worldRef.current.style.transform = `translateZ(${t * DEPTH}px) rotateY(${sway}deg)`;
      }
      roomRefs.current.forEach((room, i) => {
        if (!room) return;
        const z = (t - i) * DEPTH; // > 0 = camera aage nikal gayi
        const opacity = z > 0 ? Math.max(0, 1 - z / (DEPTH * 0.3)) : Math.max(0, 1 + z / (DEPTH * 2.2));
        room.style.opacity = String(opacity);
        room.style.visibility = opacity < 0.02 ? "hidden" : "visible";
        const ui = uiRefs.current[i];
        if (ui) ui.style.opacity = String(Math.max(0, 1 - Math.abs(t - i) * 2.5));
      });
      if (barRef.current) barRef.current.style.transform = `scaleY(${p})`;

      const idx = Math.min(STEPS.length - 1, Math.round(t));
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const goTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + (total * i) / (STEPS.length - 1);
    window.scrollTo({ top, behavior: "smooth" });
  };

  const Header = (
    <div className="max-w-xl">
      <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-brand-400">How to search</p>
      <h2 className="mt-3 font-display text-[2.2rem] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl">
        Take the <span className="font-serif font-normal normal-case italic text-brand-500">tour</span>
      </h2>
    </div>
  );

  const Cta = (
    <div className="flex flex-wrap gap-3">
      <Link href="#hero-search" className="inline-flex h-12 items-center gap-2.5 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white hover:bg-brand-600">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
        Start searching
      </Link>
      <Link href="/map-search" className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white hover:bg-white/10">
        <FontAwesomeIcon icon={faMapLocationDot} className="h-4 w-4 text-brand-400" />
        Open the map
      </Link>
    </div>
  );

  /* ---------- reduced motion: simple list ---------- */
  if (reduced) {
    return (
      <section id="how-to-search" className="bg-ink py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {Header}
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.room} className="overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10">
                <div className="relative aspect-[4/3]">
                  <Image src={s.src} alt={s.room} fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <p className="text-sm font-semibold text-brand-400">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10">{Cta}</div>
        </div>
      </section>
    );
  }

  const step = STEPS[active];

  return (
    <section id="how-to-search" ref={sectionRef} className="relative bg-ink text-white" style={{ height: `${STEPS.length * 90 + 40}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Glow */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/20 blur-[120px]" />

        {/* 3D stage */}
        <div className="absolute inset-0 flex items-center justify-center [perspective:1100px] lg:justify-end lg:pr-[20%]">
          <div ref={worldRef} className="relative h-[52svh] w-[min(78vw,420px)] [transform-style:preserve-3d] lg:h-[62svh] lg:w-[min(30vw,440px)]">
            {STEPS.map((s, i) => (
              <div
                key={s.room}
                ref={(el) => {
                  roomRefs.current[i] = el;
                }}
                className="absolute inset-0 [transform-style:preserve-3d]"
                style={{ transform: `translateZ(${-i * DEPTH}px)` }}
              >
                {/* Darwaza frame */}
                <div className="absolute inset-0 overflow-hidden rounded-t-[200px] rounded-b-2xl border-[10px] border-[#1c1c1c] bg-neutral-800 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.9)]">
                  <Image src={s.src} alt="" fill sizes="(max-width:1024px) 78vw, 32vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
                    0{i + 1} {s.room}
                  </span>
                </div>
                {/* Floating UI (kamre se aage) */}
                <div
                  ref={(el) => {
                    uiRefs.current[i] = el;
                  }}
                  className="absolute -left-[30%] top-[14%] [transform:translateZ(140px)] max-lg:-left-[6%] max-lg:top-[6%] max-lg:origin-top-left max-lg:scale-[0.8]"
                >
                  {s.ui}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Text panel */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pb-8 pt-24 sm:px-6 lg:justify-center lg:px-8 lg:pb-0 lg:pt-0">
          <div className="lg:max-w-[420px]">
            {Header}
            <p className="mt-4 hidden text-[15px] leading-relaxed text-white/60 lg:block">Scroll to walk through the house. Each room shows one step of finding a property here.</p>
          </div>

          <div className="lg:mt-12 lg:max-w-[420px]">
            <div key={active} className="rounded-2xl bg-black/50 p-5 backdrop-blur-md ring-1 ring-white/10 [animation:sm-tour-in_.6s_cubic-bezier(.2,.7,.2,1)_both] lg:bg-transparent lg:p-0 lg:ring-0 lg:backdrop-blur-0">
              <p className="text-sm font-semibold text-brand-400">
                Step {active + 1} of {STEPS.length}
              </p>
              <h3 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/75">{step.text}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-[13px] font-medium text-white/55">
                <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-brand-400" />
                Where: {step.where}
              </p>
              {active === STEPS.length - 1 && <div className="mt-5">{Cta}</div>}
            </div>
          </div>
        </div>

        {/* Progress rail */}
        <div className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 sm:block lg:right-8">
          <div className="relative flex flex-col gap-5 pl-4">
            <span className="absolute bottom-1 left-0 top-1 w-px bg-white/15" />
            <span ref={barRef} className="absolute left-0 top-1 h-[calc(100%-8px)] w-px origin-top bg-brand-500" style={{ transform: "scaleY(0)" }} />
            {STEPS.map((s, i) => (
              <button
                key={s.room}
                type="button"
                onClick={() => goTo(i)}
                className={`text-left text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${i === active ? "text-white" : "text-white/40 hover:text-white/70"}`}
              >
                0{i + 1}
                <span className="ml-2 hidden xl:inline">{s.room}</span>
              </button>
            ))}
          </div>
        </div>

        <style>{`@keyframes sm-tour-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }`}</style>
      </div>
    </section>
  );
}