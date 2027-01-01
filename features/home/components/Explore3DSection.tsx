// FILE PATH: features/home/components/Explore3DSection.tsx   (REPLACE)
// "See your flat before it is built": building khud menu hai. Baayen Season Heights ka seedha saamne wala 3D manzar,
// kisi bhi manzil par mouse le jao ya tap karo: wo manzil roshan rehti hai, baaki andhera, aur daayen us ke andar ka kamra khulta hai.
// Koi na chhue to manzil khud aahista badalti hai (section screen par ho tab).
// Manzilon ki jagah (%) tasveer public/images/projects/season-heights/tower-front.webp se naapi hui hai: tasveer badlo to yeh bhi.
"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/lib/constants/projects";

const SH = "/images/projects/season-heights";
const ROOF = 23;
const ROOMS = {
  roof: { label: "Rooftop", src: `${SH}/wide-roof.webp`, pos: "60% 50%" },
  bed: { label: "Bedroom", src: `${SH}/wide-bedroom.webp`, pos: "50% 50%" },
  living: { label: "Living room", src: `${SH}/wide-living.webp`, pos: "60% 50%" },
  gym: { label: "Gym", src: `${SH}/wide-gym.webp`, pos: "60% 50%" },
  lobby: { label: "Lobby", src: `${SH}/wide-lobby.webp`, pos: "45% 50%" },
} as const;
type RoomKey = keyof typeof ROOMS;
const KEYS = Object.keys(ROOMS) as RoomKey[];

const roomOf = (f: number): RoomKey => (f >= ROOF ? "roof" : f === 1 ? "gym" : f <= 0 ? "lobby" : f % 2 ? "bed" : "living");
const nameOf = (f: number) => (f >= ROOF ? "Rooftop" : f === 1 ? "Gym" : f <= 0 ? "Lobby" : `Floor ${f}`);

/** Manzil ki patti tasveer par: upar, unchai, baayan, chaurai (sab %) */
const FH = 3.44;
const bandOf = (f: number) =>
  f >= ROOF ? { top: 7, h: 5.4, left: 19.9, w: 55.8 } : f === 1 ? { top: 85.7, h: 5.3, left: 4.6, w: 95.4 } : f <= 0 ? { top: 91, h: 5.3, left: 9.5, w: 90.5 } : { top: 12.3 + (22 - f) * FH, h: FH, left: 19.9, w: 55.8 };
const floorAt = (y: number) => (y < 12.3 ? ROOF : y < 84.6 ? 22 - Math.floor((y - 12.3) / FH) : y < 91 ? 1 : 0);

/** Saath wale 5 button aur khud chalne ki tarteeb */
const STOPS = [
  { f: ROOF, y: 9 },
  { f: 17, y: 31 },
  { f: 10, y: 55 },
  { f: 1, y: 78 },
  { f: 0, y: 91 },
];

export default function Explore3DSection() {
  const ref = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const [floor, setFloor] = useState(17);
  const [seen, setSeen] = useState<RoomKey[]>(["bed"]);
  const [auto, setAuto] = useState(false);
  const room = roomOf(floor);
  const band = bandOf(floor);
  const href = PROJECTS[0] ? `/projects/${PROJECTS[0].slug}` : "/projects";

  const go = (f: number) => {
    const k = roomOf(f);
    setSeen((s) => (s.includes(k) ? s : [...s, k]));
    setFloor(f);
  };
  const pick = (f: number) => {
    touched.current = true;
    setAuto(false);
    setSeen(KEYS);
    go(f);
  };
  const onTower = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = floorAt(((e.clientY - r.top) / r.height) * 100);
    if (f !== floor) pick(f);
  };

  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setAuto(e.isIntersecting && !touched.current), { threshold: 0.35 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const i = STOPS.findIndex((s) => s.f === floor);
    const next = STOPS[(i + 1) % STOPS.length].f;
    const k = roomOf(next);
    setSeen((s) => (s.includes(k) ? s : [...s, k]));
    const t = setTimeout(() => setFloor(next), 3800);
    return () => clearTimeout(t);
  }, [auto, floor]);

  const move = "transition-[top,height,left,width] duration-700 ease-[cubic-bezier(0.22,1,0.3,1)]";

  return (
    <section ref={ref} className="bg-ink text-white lg:flex lg:h-[clamp(580px,calc(92svh/var(--z)),760px)] lg:flex-row-reverse">
      {/* ---------- Kamra ---------- */}
      <div className="relative isolate flex h-[330px] min-w-0 flex-col justify-end overflow-hidden sm:h-[440px] lg:h-full lg:flex-1">
        {KEYS.map(
          (k) =>
            seen.includes(k) && (
              <Image
                key={k}
                src={ROOMS[k].src}
                alt={k === room ? `${ROOMS[k].label} in Season Heights, 3D picture` : ""}
                fill
                sizes="(min-width:1024px) 60vw, 100vw"
                style={{ objectPosition: ROOMS[k].pos }}
                className={`-z-20 object-cover transition-opacity duration-700 ease-out ${k === room ? "opacity-100" : "opacity-0"}`}
              />
            )
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,9,13,0.94)_0%,rgba(8,9,13,0.66)_30%,rgba(8,9,13,0)_66%)]" />
        <div className="px-4 pb-5 sm:px-6 lg:px-12 lg:pb-12 lg:pr-[max(3rem,calc((100vw/var(--z)-80rem)/2+2rem))]">
          <p className="text-[16px] font-bold lg:text-[18px]" aria-live="polite">
            {floor > 1 && floor < ROOF ? `${nameOf(floor)}, ${ROOMS[room].label.toLowerCase()}` : ROOMS[room].label}
          </p>
          <div className="mt-1 lg:mt-2 lg:flex lg:items-end lg:justify-between lg:gap-10">
            <div>
              <h2 className="max-w-xl font-wide text-[1.875rem] leading-[1.06] sm:text-[2.5rem] lg:text-[3rem]">See your flat before it is built</h2>
              <p className="mt-2 text-[16px] text-white/90 lg:text-[18px]">Touch any floor of the tower to look inside.</p>
            </div>
            <Link href={href} className="mt-4 hidden h-12 shrink-0 items-center rounded-xl bg-brand-500 px-6 text-[16px] font-bold transition-colors hover:bg-white hover:text-ink lg:inline-flex">
              Open the 3D tour
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- Building: har manzil dabti hai ---------- */}
      <div className="relative h-[400px] shrink-0 overflow-hidden sm:h-[520px] lg:h-full">
        <div
          onPointerMove={(e) => e.pointerType === "mouse" && onTower(e)}
          onPointerDown={onTower}
          className="relative h-full cursor-pointer touch-pan-y [aspect-ratio:1254/1458] max-lg:[mask-image:linear-gradient(to_right,#000_76%,transparent)] sm:max-lg:mx-auto sm:max-lg:[mask-image:none]"
        >
          <Image src={`${SH}/tower-front.webp`} alt="Season Heights tower at night, seen from the front" fill sizes="(min-width:1024px) 650px, 90vw" className="pointer-events-none select-none object-cover" />
          {/* Chuni hui manzil ke ilawa sab andhera */}
          <span aria-hidden="true" style={{ height: `${band.top}%`, top: 0 }} className={`pointer-events-none absolute inset-x-0 bg-[#05070d]/50 ${move}`} />
          <span aria-hidden="true" style={{ top: `${band.top + band.h}%`, height: `${100 - band.top - band.h}%` }} className={`pointer-events-none absolute inset-x-0 bg-[#05070d]/50 ${move}`} />
          <span
            aria-hidden="true"
            style={{ top: `${band.top}%`, height: `${band.h}%`, left: `${band.left}%`, width: `${band.w}%` }}
            className={`pointer-events-none absolute shadow-[0_0_0_2px_#ff6a00,0_0_34px_6px_rgba(255,106,0,0.55)] ${move}`}
          />
          <span aria-hidden="true" style={{ top: `${band.top + band.h / 2}%` }} className={`pointer-events-none absolute left-0 w-[19%] -translate-y-1/2 pr-2 text-right text-[13px] font-bold leading-tight text-white sm:text-[15px] ${move}`}>
            {floor > 1 && floor < ROOF ? nameOf(floor) : ""}
          </span>
        </div>

        {/* 5 seedhe raaste (keyboard aur mobile ke liye aasan) */}
        <ul className="contents">
          {STOPS.map((s) => {
            const on = roomOf(s.f) === room;
            return (
              <li key={s.f} style={{ top: `${s.y}%` }} className="absolute right-3 -translate-y-1/2 lg:right-4">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(s.f)}
                  className={`h-10 rounded-lg px-3 text-[14px] font-bold transition-colors duration-300 lg:text-[15px] ${on ? "bg-brand-500 text-white" : "bg-black/45 text-white backdrop-blur-sm hover:bg-white hover:text-ink"}`}
                >
                  {ROOMS[roomOf(s.f)].label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="px-4 pb-8 pt-4 sm:px-6 lg:hidden">
        <Link href={href} className="flex h-12 items-center justify-center rounded-xl bg-brand-500 text-[16px] font-bold">
          Open the 3D tour
        </Link>
      </div>
    </section>
  );
}