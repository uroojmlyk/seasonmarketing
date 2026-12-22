// FILE PATH: features/home/components/HeroSection.tsx   (REPLACE)
// Home hero (reference: 360 Hipodromo jaisa):
// - Poori screen par Season Heights ki sunset render (asli jaisi 3D render, ek hi halki tasveer = foran khulta hai).
// - 3D movement (desktop): render 3 layers me hai (aasman, shehar, towers). Page khulte hi camera aage
//   aata hai (towers shehar se tez bare hote hain = gehrai), mouse ke sath har layer alag raftaar se hilti hai,
//   aur khud se bhi aahista "saans" leti hai, badal chalte hain. Sirf CSS transform, koi WebGL nahi = tez.
//   Mobile par ek hi tasveer (aahista zoom). Reduce motion on ho to sab ruka hua.
// - Desktop: building ke kisi bhi floor par mouse le jao, woh floor roshan hota hai aur card batata hai
//   kitne apartment available hain. Click karo to seedha us floor ka plan (/projects explorer) khulta hai.
//   Page khulne ke thori der baad ek dafa floors neeche se upar chamakte hain, taake pata chale ye interactive hai.
// - Baayen patla column (450px): transparent badge, chhoti heading, services 3 se 4 lines ke text me,
//   phir chhota search aur SAB filters (HeroSearch compact). Buildings ke upar kuch nahi aata.
// - Availability demo data se hai (wahi jo explorer me), is liye card par "Demo project" likha hai.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowPointer, faCube, faIdCard, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import HeroSearch from "@/features/search/components/HeroSearch";
import { HERO_RENDER } from "@/lib/constants/hero-media";
import { heroStats } from "@/lib/constants/home";
import { floorUnits, getProject } from "@/lib/constants/projects";
import { HERO_FLOORS, HERO_FLOORS_VIEW } from "@/lib/constants/projects/season-heights-hero";

type Tip = { i: number; x: number; y: number };

/** Sab layers thori bari (taake hilne par kinare na dikhen) */
const BASE_SCALE = 1.05;
/** Har layer kitna hilti hai (towers sab se qareeb = sab se zyada) aur shuru me kitni bari hoti hai (camera aage aata hai) */
const DEPTH = { sky: { move: 0.22, intro: 1.08 }, ground: { move: 0.55, intro: 1.16 }, towers: { move: 1, intro: 1.3 } } as const;
const MAX_PX = 20;
/** Scroll "3D tour": hero ke apne hi height jitna scroll ho to towers tak kitna zoom ho (ground/sky kam) */
const SCROLL_ZOOM = 0.55;
/** Usi scroll ke sath camera thora upar bhi uthta hai (towers ki taraf "udne" ka feel) */
const SCROLL_RISE = 46;

export default function HeroSection() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const project = getProject(HERO_RENDER.projectSlug);
  const [tip, setTip] = useState<Tip | null>(null);
  const [scan, setScan] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const skyRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const towersRef = useRef<HTMLDivElement>(null);
  const layerRefs = { sky: skyRef, ground: groundRef, towers: towersRef };
  const diveRef = useRef<HTMLDivElement>(null);
  const mobileImgRef = useRef<HTMLImageElement>(null);

  // 3D movement (desktop): camera aage aata hai, mouse ke sath gehrai, aahista "saans" + badal,
  // aur ab scroll ke sath bhi: jitna hero scroll ho kar upar jata hai, utna camera towers ki
  // taraf "udta" hai (zoom + halka upar), yehi "scroll se andar jaana" wala 3D tour hai.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = { sky: skyRef.current, ground: groundRef.current, towers: towersRef.current };
    if (!els.sky || !els.ground || !els.towers) return;
    const section = sectionRef.current;

    let tx = 0, ty = 0, cx = 0, cy = 0;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const frame = (t: number) => {
      const p = Math.min(1, (t - t0) / 2800);
      const ease = 1 - Math.pow(1 - p, 3);
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      // khud se halki movement (mouse na bhi hile to zinda lage)
      const bx = Math.sin(t / 4600) * 0.45;
      const by = Math.cos(t / 6100) * 0.3;

      // Scroll progress: hero apni hi height ke andar kitna upar scroll ho chuka (0..1)
      const rect = section?.getBoundingClientRect();
      const raw = rect ? -rect.top / Math.max(1, rect.height * 0.85) : 0;
      const sp = Math.min(1, Math.max(0, raw));
      const scrollEase = sp * sp * (3 - 2 * sp); // smoothstep

      (Object.keys(DEPTH) as (keyof typeof DEPTH)[]).forEach((k) => {
        const d = DEPTH[k];
        const introScale = BASE_SCALE + (d.intro - BASE_SCALE) * (1 - ease);
        const scrollScale = 1 + scrollEase * SCROLL_ZOOM * d.move;
        const scale = introScale * scrollScale;
        let x = -(cx + bx) * MAX_PX * d.move;
        const y = -(cy * 0.6 + by) * MAX_PX * 0.6 * d.move - scrollEase * SCROLL_RISE * d.move;
        if (k === "sky") x += Math.sin(t / 19000) * 26; // badal aahista chalte hain
        els[k]!.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      });
      if (diveRef.current) diveRef.current.style.opacity = String(Math.min(0.85, scrollEase * 0.85));

      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      resume();
    });
    if (section) io.observe(section);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", resume);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);

  // Mobile: ek hi tasveer hai (layers nahi), usme bhi scroll ke sath halka zoom + fade
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = mobileImgRef.current;
    const section = sectionRef.current;
    if (!img || !section) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const sp = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.85)));
        const ease = sp * sp * (3 - 2 * sp);
        img.style.transform = `scale(${(1 + ease * 0.22).toFixed(4)})`;
        if (diveRef.current) diveRef.current.style.opacity = String(Math.min(0.8, ease * 0.8));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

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
    if (!window.matchMedia("(min-width: 768px)").matches) return;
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

  return (
    <section ref={sectionRef} className="relative isolate flex min-h-[calc(100svh/var(--z))] flex-col overflow-hidden bg-night text-white">
      {/* Background: mobile par ek tasveer, desktop par 3 layers (aasman, shehar, towers) jo alag alag hilti hain */}
      <div className="hero-dawn absolute inset-0 -z-20 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={mobileImgRef}
          src={HERO_RENDER.mobile}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="hero-drift absolute inset-0 h-full w-full object-cover will-change-transform md:hidden"
        />

        <div className="absolute inset-0 hidden md:block" aria-label="Season Heights towers at sunset" role="img">
          {(["sky", "ground", "towers"] as const).map((k) => (
            <div key={k} ref={layerRefs[k]} className="absolute inset-0 will-change-transform" style={{ transform: `scale(${BASE_SCALE})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_RENDER.layers[k]} alt="" fetchPriority={k === "towers" ? "auto" : "high"} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              {k === "towers" && project && HERO_FLOORS.length > 0 && (
                <svg
                  viewBox={`0 0 ${HERO_FLOORS_VIEW.w} ${HERO_FLOORS_VIEW.h}`}
                  preserveAspectRatio="xMidYMid slice"
                  className="absolute inset-0 h-full w-full"
                  onPointerLeave={() => setTip(null)}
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
        {/* Konon me halka andhera (camera lens jaisa) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_65%_45%,transparent_45%,rgba(15,19,17,0.35)_100%)]" />
        {/* Scroll "3D tour": jaise jaise scroll karein, camera towers ki taraf jata lagta hai aur yeh
            andhera dheere dheere bharta hai (udan/dive jaisa feel, agli section tak) */}
        <div ref={diveRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-night opacity-0" />
      </div>

      {/* Parhne ke liye andhera: baayen (text) aur neeche (search) zyada, building wala hissa saaf */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,19,17,0.8)_0%,rgba(15,19,17,0.55)_28%,rgba(15,19,17,0.1)_46%,rgba(15,19,17,0)_54%)] max-md:bg-[linear-gradient(180deg,rgba(15,19,17,0.25)_0%,rgba(15,19,17,0)_22%,rgba(15,19,17,0.82)_50%,rgba(15,19,17,0.95)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34%] bg-gradient-to-t from-night/90 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-night/50 to-transparent" />

      {/* Content: khud clicks nahi rokta (building ke floors hover ho sakein), sirf apne hisse */}
      <div className="pointer-events-none mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-6 pt-28 sm:px-6 sm:pb-8 lg:px-8 lg:pt-32">
        <div className="max-w-[450px]">
          <p className="hero-fade inline-flex items-center gap-2 rounded-full border border-white/45 px-3 py-1 text-[12.5px] font-semibold text-white">
            <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3 text-brand-400" />
            Pakistan&apos;s trusted property portal
          </p>
          <h1 className="hero-fade mt-3.5 text-balance font-display text-[1.65rem] font-extrabold leading-[1.14] tracking-[-0.02em] [text-shadow:0_2px_24px_rgba(0,0,0,0.55)] sm:text-[2.1rem]">
            Buy, rent, sell or market property across Pakistan
          </h1>
          {/* Season Marketing kya karta hai: sirf text, 3 se 4 lines */}
          <p className="hero-fade mt-3 text-[14.5px] leading-relaxed text-white/90 [text-shadow:0_1px_14px_rgba(0,0,0,0.6)] sm:text-[15px]">
            Find homes, plots and shops, or post your own. Tour new projects in 3D, compare society payment plans and NOC status, find agents in your city, and advertise property.
          </p>
        </div>

        {/* Search + sab filters (chhota size, taake buildings nazar aayen) */}
        <div id="hero-search" className="hero-fade pointer-events-auto mt-4 w-full max-w-[450px] scroll-mt-24">
          <HeroSearch tone="dark" compact />
        </div>

        {/* Neeche ki patli line */}
        <div className="hero-fade pointer-events-auto mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-white/15 pt-3.5 text-[13px] text-white/70 sm:text-sm">
          <span>
            <strong className="font-semibold text-white">{heroStats.listings.toLocaleString("en-PK")}</strong> listings live
          </span>
          <span className="hidden sm:inline">
            <strong className="font-semibold text-white">{heroStats.forRent.toLocaleString("en-PK")}</strong> for rent
          </span>
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faIdCard} className="h-3.5 w-3.5 text-brand-400" />
            ID-checked owners are labelled
          </span>
          <Link href={`/projects/${HERO_RENDER.projectSlug}`} className="inline-flex items-center gap-2 font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-brand-400 sm:ml-auto">
            <FontAwesomeIcon icon={faCube} className="h-3.5 w-3.5 text-brand-400" />
            Explore Season Heights in 3D
          </Link>
        </div>
      </div>

      {/* Hint (desktop): building ke paas, pehli hover ke baad gayab */}
      {project && HERO_FLOORS.length > 0 && (
        <div
          className={`pointer-events-none absolute right-6 top-28 hidden items-center gap-2.5 rounded-full bg-night/55 px-4 py-2 text-[13px] font-medium text-white ring-1 ring-white/15 backdrop-blur-md transition-opacity duration-500 md:flex lg:right-10 ${
            touched ? "opacity-0" : "hero-fade opacity-100"
          }`}
        >
          <FontAwesomeIcon icon={faArrowPointer} className="h-3.5 w-3.5 text-brand-400" />
          Point at any floor to see what is available
        </div>
      )}

      {/* Floor card (cursor ke sath) */}
      {tip && s && f && (
        <div
          className="pointer-events-none absolute z-30 hidden w-[280px] rounded-2xl bg-white p-4 text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] md:block"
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