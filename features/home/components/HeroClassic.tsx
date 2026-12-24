// FILE PATH: features/home/components/HeroClassic.tsx   (REPLACE)
// Purana hero (tasveer + kamron ka 3D safar). Ab sirf un devices par jahan 3D shehar nahi chal sakta
// (HeroSection.tsx khud faisla karta hai). Andar ka sab kuch pehle jaisa.
// - Season Heights ki sunset render 3 layers me (aasman, shehar, towers), mouse ke sath gehrai.
// - Khud se 3D safar: page khulte hi camera Tower A ki taraf jata hai, balcony se andar, phir living room,
//   kitchen aur bedroom, aur khatam hote hi thore waqfe ke baad dobara. Ye asli 3D hai
//   (features/home/three/roomFlight.ts), video nahi. Neeche buttons se kisi bhi kamre me ja sakte hain ya rok
//   sakte hain. Files page khulte hi aane lagti hain (~0.8 MB), jitni jaldi aayein utni jaldi tour shuru.
//   Purana phone, data saver ya reduce motion ho to sirf bahar wala manzar rehta hai.
// - Bahar: kisi floor par mouse le jao to available apartments, click se us floor ka plan.
// - Jagah: laptop / LED par text baayen aur upar neeche se beech me. Mobile / tablet par text aur search
//   sab se upar (menu ke foran baad), building un ke neeche apne khane me. Har screen par ek jaisa.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowPointer, faCity, faCube, faIdCard, faPause, faPlay, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import HeroSearch from "@/features/search/components/HeroSearch";
import { HERO_RENDER } from "@/lib/constants/hero-media";
import { TOUR_LENGTH, TOUR_ROOMS } from "@/lib/constants/hero-tour";
import { heroStats } from "@/lib/constants/home";
import { floorUnits, getProject } from "@/lib/constants/projects";
import { HERO_FLOORS, HERO_FLOORS_VIEW } from "@/lib/constants/projects/season-heights-hero";
import type { RoomFlight } from "@/features/home/three/roomFlight";

type Tip = { i: number; x: number; y: number };

/** Sab layers thori bari (taake hilne par kinare na dikhen) */
const BASE_SCALE = 1.05;
/** Har layer kitna hilti hai (towers sab se qareeb = sab se zyada) aur shuru me kitni bari hoti hai */
const DEPTH = { sky: { move: 0.22, intro: 1.08 }, ground: { move: 0.55, intro: 1.16 }, towers: { move: 1, intro: 1.3 } } as const;
const MAX_PX = 20;

/** Camera jis floor me jata hai: Tower A, floor 12 (render ke pixel) */
const TARGET = { tower: "A", floor: 12, x: 1358, y: 781 };
/** Bahar kitni der rukna hai (second): page khulte hi (bas building ek nazar dikhe) aur har chakkar ke baad.
 *  Tour khatam hote hi thori der me phir khud shuru ho jata hai, jab tak user "pause" na kare. */
const FIRST_WAIT = 0.4;
const NEXT_WAIT = 1.6;
/** Tower ki taraf zoom: kitni der, aur kitna (itna ke agle 3D manzar se size mil jaye) */
const ZOOM_SEC = 2.1;
const ZOOM_TO = 4.2;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};

export default function HeroClassic({ onBackToCity }: { onBackToCity?: () => void } = {}) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const project = getProject(HERO_RENDER.projectSlug);
  const [tip, setTip] = useState<Tip | null>(null);
  const [scan, setScan] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const skyRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const towersRef = useRef<HTMLDivElement>(null);
  const layerRefs = { sky: skyRef, ground: groundRef, towers: towersRef };

  /** 3D safar tayar hai? camera andar hai? kaunsa kamra? */
  const [ready, setReady] = useState(false);
  const [inside, setInside] = useState(false);
  const [room, setRoom] = useState(-1);
  const [playing, setPlaying] = useState(true);
  const flightRef = useRef<RoomFlight | null>(null);
  const playingRef = useRef(true);
  const hoverRef = useRef(false);
  const jumpRef = useRef<number | null>(null);

  // 3D safar ki files: page poora khulne ke baad, sirf jahan chal sakti hain
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
    if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "") || (nav.deviceMemory ?? 8) <= 2) return;
    const stop = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(async () => {
        try {
          const { createRoomFlight } = await import("@/features/home/three/roomFlight");
          const f = await createRoomFlight(canvas, window.innerWidth < 1024, stop.signal);
          if (stop.signal.aborted) return f.dispose();
          flightRef.current = f;
          setReady(true);
        } catch {
          // Device ya internet sath na de to bahar wala manzar hi kaafi hai
        }
      }, 0);
    };
    // Page khulte hi files mangwao (load event ka intezar nahi), taake tour foran shuru ho
    start();
    const lost = (e: Event) => {
      e.preventDefault();
      flightRef.current = null;
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      stop.abort();
      clearTimeout(timer);
      canvas.removeEventListener("webglcontextlost", lost);
      flightRef.current?.dispose();
      flightRef.current = null;
    };
  }, []);

  // Ek hi loop: bahar ki 3 layers + andar ka safar
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = { sky: skyRef.current, ground: groundRef.current, towers: towersRef.current };
    const section = sectionRef.current;
    const world = worldRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const shade = shadeRef.current;
    if (!els.sky || !els.ground || !els.towers || !section || !world || !stage || !canvas || !shade) return;

    let tx = 0, ty = 0, cx = 0, cy = 0;
    let raf = 0;
    let visible = true;
    let last = 0;
    const t0 = performance.now();

    // Safar ki halat: zoom (0..ZOOM_SEC) phir t (andar ka waqt)
    let mode: "out" | "zoom" | "in" | "leave" = "out";
    let wait = FIRST_WAIT;
    let zoom = 0;
    let t = 0;
    let alpha = 0;
    let shownRoom = -1;
    // Kamzor device ka andaza
    let slow = 0;
    let quality = 1;

    const show = (on: boolean) => {
      setInside(on);
      if (on) {
        setTip(null);
        setScan(null);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const frame = (now: number) => {
      const raw = last ? (now - last) / 1000 : 0.016;
      last = now;
      const dt = Math.min(0.05, raw);
      const p = Math.min(1, (now - t0) / 2800);
      const ease = 1 - Math.pow(1 - p, 3);
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;

      const flight = flightRef.current;
      const run = playingRef.current;
      if (flight) {
        const jump = jumpRef.current;
        if (mode === "out") {
          // Floor par mouse ho, search khula ho ya page neeche ho to intezar
          const typing = !!document.activeElement?.closest("#hero-search");
          if (jump !== null) {
            mode = "in";
            t = Math.max(0, jump - 1.4);
            show(true);
          } else if (run && !hoverRef.current && !typing && window.scrollY < window.innerHeight * 0.35) {
            wait -= dt;
            if (wait <= 0) {
              mode = "zoom";
              zoom = 0;
              t = 0;
              show(true);
            }
          }
        }
        if (mode === "zoom") {
          zoom += dt;
          alpha = smooth((zoom - 1.25) / 0.75);
          if (zoom > 1.25) t += dt;
          if (zoom >= ZOOM_SEC) mode = "in";
        } else if (mode === "in") {
          alpha = Math.min(1, alpha + dt * 1.6);
          if (alpha === 1) zoom = 0;
          if (jump !== null) {
            // Chune hue kamre tak tez chal kar (ghar ke andar se hi)
            const d = jump - t;
            const step = Math.min(Math.abs(d), dt * (1 + Math.min(5, Math.abs(d) * 1.6)));
            t += Math.sign(d) * step;
            if (Math.abs(jump - t) < 0.02) jumpRef.current = null;
          } else if (run) t += dt;
          if (t >= TOUR_LENGTH) mode = "leave";
        } else if (mode === "leave") {
          alpha = Math.max(0, alpha - dt * 1.1);
          if (jump !== null) mode = "in";
          else if (alpha === 0) {
            mode = "out";
            wait = NEXT_WAIT;
            show(false);
          }
        }

        if (alpha > 0.001) {
          const wide = window.innerWidth >= 1024;
          flight.render({ t, leanX: cx + Math.sin(now / 4600) * 0.25, leanY: cy + Math.cos(now / 6100) * 0.2, shift: wide ? 0.3 : 0 });
          slow = slow * 0.95 + raw * 0.05;
          if (slow > 0.042 && quality > 0.45) {
            quality *= 0.72;
            flight.setQuality(quality);
            slow = 0;
          }
        }
        let r = -1;
        if (mode !== "out") TOUR_ROOMS.forEach((x, i) => t >= x.from && (r = i));
        if (r !== shownRoom) {
          shownRoom = r;
          setRoom(r);
        }
      } else if (mode !== "out") {
        mode = "out";
        alpha = 0;
        zoom = 0;
        wait = NEXT_WAIT;
        show(false);
      }
      canvas.style.opacity = alpha.toFixed(3);
      shade.style.opacity = alpha.toFixed(3);

      // Bahar ki layers (andar ho to chhupi hui)
      world.style.visibility = alpha >= 1 ? "hidden" : "visible";
      if (alpha < 1) {
        const w = world.offsetWidth;
        const h = world.offsetHeight;
        const cover = Math.max(w / HERO_FLOORS_VIEW.w, h / HERO_FLOORS_VIEW.h);
        const zf = zoom / ZOOM_SEC;
        const z = zoom > 0 ? zf * zf * (2.2 - 1.2 * zf) : 0;
        // Target floor ko andar wale manzar ke beech par lana hai
        const px = (TARGET.x - HERO_FLOORS_VIEW.w / 2) * cover;
        const py = (TARGET.y - HERO_FLOORS_VIEW.h / 2) * cover;
        const wide = window.innerWidth >= 1024;
        const gx = (wide ? stage.offsetWidth * 0.65 : stage.offsetWidth / 2) - (stage.offsetWidth - w / 2);
        const gy = 0;
        const rect = section.getBoundingClientRect();
        const sp = smooth(-rect.top / Math.max(1, rect.height * 0.85));
        const amp = wide ? 1 : 0.5;
        const bx = Math.sin(now / 4600) * 0.45;
        const by = Math.cos(now / 6100) * 0.3;
        (Object.keys(DEPTH) as (keyof typeof DEPTH)[]).forEach((k) => {
          const d = DEPTH[k];
          const intro = BASE_SCALE + (d.intro - BASE_SCALE) * (1 - ease);
          const near = k === "towers" ? 1 : d.move * 0.8;
          const scale = intro * (1 + sp * 0.3 * d.move) * Math.exp(Math.log(ZOOM_TO) * z * near);
          let x = -(cx + bx) * MAX_PX * amp * d.move;
          let y = -(cy * 0.6 + by) * MAX_PX * amp * 0.6 * d.move;
          if (k === "sky") x += Math.sin(now / 19000) * 26 * amp;
          x += z * near * (gx - px * scale);
          y += z * near * (gy - py * scale);
          els[k]!.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        });
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      resume();
    });
    io.observe(section);
    const ro = new ResizeObserver(() => flightRef.current?.resize());
    ro.observe(stage);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", resume);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);

  const toggle = () => {
    playingRef.current = !playing;
    setPlaying(!playing);
  };
  const goRoom = (i: number) => {
    jumpRef.current = TOUR_ROOMS[i].at;
  };

  // Har floor ki availability (explorer wali logic, is liye dono jagah same number)
  const stats = useMemo(
    () =>
      HERO_FLOORS.map((f) => {
        const tower = project?.towers.find((t) => t.id === f.tower);
        const units = project && tower ? floorUnits(project, tower, f.floor) : [];
        return {
          towerName: tower?.name ?? `Tower ${f.tower}`,
          units,
          available: units.filter((u) => u.status === "available").length,
        };
      }),
    [project]
  );

  // Ek dafa "scan": floors neeche se upar chamakte hain (sirf desktop, reduce motion par nahi)
  useEffect(() => {
    if (!HERO_FLOORS.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    // Tower A ke floors neeche se upar
    const order = HERO_FLOORS.map((f, i) => ({ f, i }))
      .filter(({ f }) => f.tower === HERO_FLOORS[0].tower)
      .sort((a, b) => a.f.floor - b.f.floor)
      .map(({ i }) => i);
    let k = 0;
    let iv: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => {
      iv = setInterval(() => {
        if (k >= order.length) {
          setScan(null);
          if (iv) clearInterval(iv);
          return;
        }
        setScan(order[k]);
        k++;
      }, 45);
    }, 1400);
    return () => {
      clearTimeout(t);
      if (iv) clearInterval(iv);
    };
  }, []);

  const move = (i: number, e: React.PointerEvent) => {
    const r = sectionRef.current?.getBoundingClientRect();
    if (!r) return;
    hoverRef.current = e.pointerType === "mouse";
    setTouched(true);
    setScan(null);
    // Bari screens par poori site zoom hoti hai (globals.css --z): mouse ki position ko usi hisab se
    const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1;
    setTip({ i, x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z });
  };

  const open = (i: number) => {
    const f = HERO_FLOORS[i];
    router.push(`/projects/${HERO_RENDER.projectSlug}?view=floor&tower=${f.tower}&floor=${f.floor}`);
  };

  const active = tip?.i ?? scan;
  const s = tip ? stats[tip.i] : null;
  const f = tip ? HERO_FLOORS[tip.i] : null;
  // Card cursor ke daayen; screen ke kinare par ho to baayen
  const flip = tip && sectionRef.current ? tip.x > sectionRef.current.clientWidth - 320 : false;

  // Jis apartment me camera ja raha hai, us ka apna 3D page (wahan khud chal kar dekh sakte hain)
  const unit = stats[HERO_FLOORS.findIndex((x) => x.tower === TARGET.tower && x.floor === TARGET.floor)]?.units.find((u) => u.type.id === "type-3");
  const tourHref = `/projects/${HERO_RENDER.projectSlug}?view=unit&tower=${TARGET.tower}&floor=${TARGET.floor}${unit ? `&unit=${unit.id}` : ""}`;

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[calc(100svh/var(--z))] flex-col overflow-hidden bg-night text-white max-lg:bg-[#17151a]"
    >
      {/* Manzar: laptop par poori screen (text ke peeche), mobile / tablet par text ke neeche apna khana */}
      <div ref={stageRef} className="hero-dawn relative order-2 min-h-[280px] flex-1 overflow-hidden lg:absolute lg:inset-0 lg:-z-20">
        <div ref={worldRef} className="absolute right-0 top-0 aspect-[16/9] h-full min-w-full lg:aspect-auto lg:w-full" aria-label="Season Heights towers at sunset" role="img">
          {(["sky", "ground", "towers"] as const).map((k) => (
            <div key={k} ref={layerRefs[k]} className="absolute inset-0 will-change-transform" style={{ transform: `scale(${BASE_SCALE})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_RENDER.layers[k]} alt="" fetchPriority={k === "towers" ? "auto" : "high"} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              {k === "towers" && project && HERO_FLOORS.length > 0 && (
                <svg
                  viewBox={`0 0 ${HERO_FLOORS_VIEW.w} ${HERO_FLOORS_VIEW.h}`}
                  preserveAspectRatio="xMidYMid slice"
                  className={`absolute inset-0 h-full w-full ${inside ? "pointer-events-none" : ""}`}
                  onPointerLeave={() => {
                    hoverRef.current = false;
                    setTip(null);
                  }}
                >
                  {HERO_FLOORS.map((fl, i) => (
                    <polygon
                      key={`${fl.tower}-${fl.floor}`}
                      points={fl.points}
                      onPointerMove={(e) => move(i, e)}
                      onClick={() => open(i)}
                      className="cursor-pointer transition-[fill,stroke] duration-150"
                      style={{
                        fill: active === i ? "rgba(255,106,0,0.5)" : "rgba(255,255,255,0)",
                        stroke: active === i ? "rgba(255,214,170,1)" : "transparent",
                        strokeWidth: 2,
                        vectorEffect: "non-scaling-stroke",
                      }}
                    />
                  ))}
                </svg>
              )}
            </div>
          ))}
        </div>

        {/* Andar ka 3D safar */}
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />

        {/* 3D shehar se aaye hon to wapas jane ka button */}
        {onBackToCity && (
          <button
            type="button"
            onClick={onBackToCity}
            className="absolute left-3 top-3 z-30 flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-semibold text-night shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] transition-colors hover:bg-white/90 lg:bottom-[142px] lg:left-auto lg:right-8 lg:top-auto"
          >
            <FontAwesomeIcon icon={faCity} className="h-4 w-4 text-brand-600" />
            Back to the 3D city
          </button>
        )}

        {/* Mobile: upar text wale hisse me ghul jaye */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#17151a] to-transparent lg:hidden" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#17151a] to-transparent lg:hidden" />
      </div>

      {/* Laptop: text ke peeche andhera, building wala hissa saaf */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(15,19,17,0.82)_0%,rgba(15,19,17,0.58)_28%,rgba(15,19,17,0.12)_46%,rgba(15,19,17,0)_54%)] lg:block" />
      <div ref={shadeRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(15,19,17,0.72)_0%,rgba(15,19,17,0.55)_30%,rgba(15,19,17,0.1)_50%,rgba(15,19,17,0)_60%)] opacity-0 lg:block" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[26%] bg-gradient-to-t from-night/85 to-transparent lg:block" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-32 bg-gradient-to-b from-night/50 to-transparent lg:block" />

      {/* Text + search. Laptop par upar neeche se beech me, mobile par menu ke foran baad. Khud clicks nahi rokta. */}
      <div className="pointer-events-none relative z-10 order-1 mx-auto flex w-full max-w-7xl flex-col px-4 pb-3 pt-[88px] sm:px-6 sm:pt-[104px] lg:flex-1 lg:justify-center lg:px-8 lg:pb-4 lg:pt-24">
        <div className="max-w-[450px] max-lg:max-w-xl">
          <p className="hero-fade inline-flex items-center gap-2 rounded-full border border-white/45 px-3 py-1 text-[12.5px] font-semibold text-white">
            <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3 text-brand-400" />
            Pakistan&apos;s trusted property portal
          </p>
          <h1 className="hero-fade mt-3 text-balance font-display text-[1.65rem] font-extrabold leading-[1.14] tracking-[-0.02em] [text-shadow:0_2px_24px_rgba(0,0,0,0.55)] sm:text-[2.1rem]">
            Buy, rent, sell or market property across Pakistan
          </h1>
          {/* Season Marketing kya karta hai: sirf text, 3 se 4 lines */}
          <p className="hero-fade mt-2.5 text-[14.5px] leading-relaxed text-white/90 [text-shadow:0_1px_14px_rgba(0,0,0,0.6)] sm:text-[15px]">
            Find homes, plots and shops, or post your own. Tour new projects in 3D, compare society payment plans and NOC status, find agents in your city, and advertise property.
          </p>
        </div>

        {/* Search + sab filters (chhota size, taake buildings nazar aayen) */}
        <div id="hero-search" className="hero-fade pointer-events-auto mt-4 w-full max-w-[450px] scroll-mt-24 max-lg:max-w-xl">
          <HeroSearch tone="dark" compact />
        </div>
      </div>

      {/* Safar ke buttons: roko / chalao, aur seedha kisi kamre me */}
      {ready && (
        <div
          role="group"
          aria-label="3D apartment tour"
          className="hero-fade absolute bottom-[68px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 whitespace-nowrap rounded-full bg-night/75 p-1 ring-1 ring-white/20 backdrop-blur-md lg:bottom-[86px] lg:left-auto lg:right-8 lg:translate-x-0"
        >
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause the tour" : "Play the tour"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition-colors hover:bg-brand-600"
          >
            <FontAwesomeIcon icon={playing ? faPause : faPlay} className="h-3.5 w-3.5" />
          </button>
          {TOUR_ROOMS.map((r, i) => (
            <button
              key={r.label}
              type="button"
              aria-pressed={room === i}
              onClick={() => goRoom(i)}
              className={`h-9 rounded-full px-2.5 text-[12.5px] font-semibold transition-colors sm:px-3.5 sm:text-[13px] ${room === i ? "bg-white text-night" : "text-white/85 hover:bg-white/15 hover:text-white"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      )}

      {/* Neeche ki patli line */}
      <div className="relative z-10 order-3 mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8 lg:pb-6">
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
            href={inside ? tourHref : `/projects/${HERO_RENDER.projectSlug}`}
            className="inline-flex items-center gap-2 font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-brand-400 lg:ml-auto lg:mr-16"
          >
            <FontAwesomeIcon icon={faCube} className="h-3.5 w-3.5 text-brand-400" />
            {inside ? "Walk through this apartment" : "Explore Season Heights in 3D"}
          </Link>
        </div>
      </div>

      {/* Hint (laptop): building ke paas, pehli hover ke baad ya andar jate hi gayab */}
      {project && HERO_FLOORS.length > 0 && (
        <div
          className={`pointer-events-none absolute right-8 top-28 hidden items-center gap-2.5 rounded-full bg-night/55 px-4 py-2 text-[13px] font-medium text-white ring-1 ring-white/15 backdrop-blur-md transition-opacity duration-500 lg:flex ${
            touched || inside ? "!opacity-0" : "hero-fade"
          }`}
        >
          <FontAwesomeIcon icon={faArrowPointer} className="h-3.5 w-3.5 text-brand-400" />
          Point at any floor to see what is available
        </div>
      )}

      {/* Floor card (cursor ke sath) */}
      {tip && s && f && !inside && (
        <div
          className="pointer-events-none absolute z-30 hidden w-[280px] rounded-2xl bg-white p-4 text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] lg:block"
          // Card cursor se upar, taake roshan floor nazar aata rahe
          style={{ left: flip ? tip.x - 300 : tip.x + 20, top: Math.max(96, tip.y - 170) }}
        >
          <p className="text-[11px] font-semibold text-amber-700">Season Heights, demo project</p>
          <p className="mt-0.5 text-[17px] font-semibold">
            {s.towerName}, floor {f.floor}
          </p>
          <p className="mt-1 text-sm text-night/70">
            <strong className={s.available ? "text-emerald-700" : "text-night"}>{s.available}</strong> of {s.units.length} apartments available
          </p>
          <div className="mt-3 flex gap-1" aria-hidden="true">
            {s.units.map((u) => (
              <span
                key={u.id}
                className={`h-2 flex-1 rounded-full ${u.status === "available" ? "bg-emerald-500" : u.status === "reserved" ? "bg-amber-400" : "bg-night/15"}`}
              />
            ))}
          </div>
          <p className="mt-3 text-[12px] font-semibold text-brand-700">Click to open this floor plan</p>
        </div>
      )}
    </section>
  );
}