// FILE PATH: features/earth/EarthStage.tsx   (REPLACE)
//
// Home hero: asli Islamabad 3D me (Google Photorealistic 3D Tiles), film jaisa.
// - Page khulte hi: Margalla ke upar se shehar me utarna, Faisal Masjid, Blue Area, Pakistan Monument,
//   phir naye societies ki taraf. Neeche film jaisa naam (caption) aur upar neeche kaali pattiyan.
// - "Explore Islamabad": aazad urna ya sarak par chalna. Bare teer wale buttons (dabaye rakho), ghaseet
//   kar dekhna, scroll se qareeb / door, aur zameen par click se wahan tak safar.
// - "Societies": har society ka button. Click par camera us society ki asli jagah par urta hai aur saari
//   maloomat (NOC, kahan se shuru qeemat, plot sizes, location, raaste) ka panel khulta hai.
// - "Season Heights": hamara banaya hua 3D model (manzilen, flat ke andar).
// Key na ho, internet / device saath na de, ya Google tiles na aayen: onFail() aur hero apna 3D shehar
// dikhata hai.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faArrowRotateLeft,
  faArrowRotateRight,
  faArrowDown,
  faArrowUp,
  faBuilding,
  faChevronDown,
  faChevronLeft,
  faChevronUp,
  faLocationDot,
  faMagnifyingGlass,
  faMountainSun,
  faPersonRunning,
  faPersonWalking,
  faPlaneUp,
  faRoute,
  faXmark,
  faMosque,
  faLandmark,
} from "@fortawesome/free-solid-svg-icons";
import { SOCIETY_REGISTRY, getSociety, type Society, type SocietyMeta } from "@/lib/constants/societies";
import { cityCapable } from "@/features/city/components/CityStage";
import type { Earth } from "./engine";
import { IDLE, INTRO, LANDMARKS } from "./places";
import { societyPin, type Pin } from "./geo";

const LANDMARK_ICON: Record<string, typeof faMosque> = { faisal: faMosque, margalla: faMountainSun, blue: faBuilding, monument: faLandmark, centaurus: faBuilding };

export default function EarthStage({
  apiKey,
  onFail,
  onExploreChange,
  onSeasonHeights,
}: {
  apiKey: string;
  onFail: () => void;
  onExploreChange: (on: boolean) => void;
  onSeasonHeights: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const earthRef = useRef<Earth | null>(null);
  const pinRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pinsRef = useRef<Record<string, Pin>>({});
  const [ready, setReady] = useState(false);
  const [caption, setCaption] = useState<{ t: string; s?: string; k: number } | null>(null);
  const [exploring, setExploring] = useState(false);
  const [mode, setMode] = useState<"fly" | "walk">("fly");
  const [list, setList] = useState(false);
  const [pins, setPins] = useState<Record<string, Pin>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [info, setInfo] = useState<{ meta: SocietyMeta; full: Society | null; pin: Pin } | null>(null);
  const [missing, setMissing] = useState<SocietyMeta | null>(null);
  const [credits, setCredits] = useState("");
  const exploringRef = useRef(false);

  const setExplore = useCallback(
    (on: boolean) => {
      exploringRef.current = on;
      setExploring(on);
      onExploreChange(on);
    },
    [onExploreChange],
  );

  // ---- duniya ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!cityCapable()) {
      onFail();
      return;
    }
    let dead = false;
    let raf = 0;
    const mobile = window.innerWidth < 1024 || window.matchMedia("(pointer: coarse)").matches;
    (async () => {
      try {
        const { createEarth } = await import("./engine");
        const e = await createEarth(canvas, apiKey, {
          mobile,
          onCaption: (t, s) => !dead && setCaption(t ? { t, s, k: Date.now() } : null),
          onReady: () => !dead && setReady(true),
          onFail: () => !dead && onFail(),
        });
        if (dead) return e.dispose();
        earthRef.current = e;
        e.tour(INTRO, IDLE);
        // markers + Google ka credit, har frame (React render ke baghair)
        let n = 0;
        const tick = () => {
          raf = requestAnimationFrame(tick);
          placePins(e);
          if (++n % 60 === 0) setCredits(e.attributions());
        };
        raf = requestAnimationFrame(tick);
      } catch {
        if (!dead) onFail();
      }
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      earthRef.current?.dispose();
      earthRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  // tayar hone ke baad sab societies ki jagah aahista aahista dhoondo (pins ke liye)
  useEffect(() => {
    if (!ready) return;
    let stop = false;
    (async () => {
      for (const s of SOCIETY_REGISTRY) {
        if (stop) return;
        if (pinsRef.current[s.slug]) continue;
        const full = await getSociety(s.slug);
        const p = await societyPin(apiKey, s.slug, full?.location?.mapQuery ?? s.name);
        if (p) {
          pinsRef.current = { ...pinsRef.current, [s.slug]: p };
          setPins(pinsRef.current);
        }
        await new Promise((r) => setTimeout(r, 250));
      }
    })();
    return () => {
      stop = true;
    };
  }, [ready, apiKey]);

  const placePins = (e: Earth) => {
    const shown: { x: number; y: number }[] = [];
    const items = Object.entries(pinsRef.current)
      .map(([slug, p]) => ({ slug, p, s: e.project(p.lat, p.lon) }))
      .sort((a, b) => (a.s?.d ?? 1e12) - (b.s?.d ?? 1e12));
    for (const { slug, s } of items) {
      const b = pinRefs.current.get(slug);
      if (!b) continue;
      const on = s && s.d < 60000 && !shown.some((q) => Math.abs(q.x - s.x) < 140 && Math.abs(q.y - s.y) < 30) && shown.length < 8;
      if (!on || !s) {
        b.style.opacity = "0";
        b.style.pointerEvents = "none";
        continue;
      }
      shown.push(s);
      b.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -100%)`;
      b.style.opacity = "1";
      b.style.pointerEvents = "auto";
    }
  };

  // ---- society par jao ----
  const goSociety = useCallback(
    async (meta: SocietyMeta) => {
      const e = earthRef.current;
      if (!e) return;
      setList(false);
      setInfo(null);
      setMissing(null);
      if (!exploringRef.current) setExplore(true);
      setBusy(meta.slug);
      const full = await getSociety(meta.slug);
      const pin = pinsRef.current[meta.slug] ?? (await societyPin(apiKey, meta.slug, full?.location?.mapQuery ?? meta.name));
      setBusy(null);
      if (!pin) {
        setMissing(meta);
        return;
      }
      pinsRef.current = { ...pinsRef.current, [meta.slug]: pin };
      setPins(pinsRef.current);
      setMode("fly");
      const far = e.where();
      const km = Math.hypot((pin.lat - far.lat) * 111, (pin.lon - far.lon) * 93);
      await e.flyTo(
        { lat: pin.lat, lon: pin.lon, heading: far.heading + 40, pitch: 34, range: 1600, dur: Math.min(14, 4 + km / 25), spin: 3, caption: meta.name, sub: meta.cityLabel },
        "hold",
      );
      setInfo({ meta, full, pin });
    },
    [apiKey, setExplore],
  );

  const goLandmark = useCallback(
    async (id: string) => {
      const e = earthRef.current;
      const l = LANDMARKS.find((x) => x.id === id);
      if (!e || !l) return;
      setInfo(null);
      setList(false);
      if (!exploringRef.current) setExplore(true);
      await e.flyTo({ ...l, spin: 3 }, "hold");
    },
    [setExplore],
  );

  const enter = () => {
    setExplore(true);
    setMode("fly");
    earthRef.current?.setFree("fly");
    wrapRef.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const leave = () => {
    setExplore(false);
    setInfo(null);
    setList(false);
    setMissing(null);
    earthRef.current?.tour([], IDLE);
  };
  const free = (m: "fly" | "walk") => {
    setMode(m);
    setInfo(null);
    earthRef.current?.setFree(m);
  };

  // keyboard (sirf explore me)
  useEffect(() => {
    if (!exploring) return;
    const set = (code: string, on: boolean) => {
      const i = earthRef.current?.input;
      if (!i) return false;
      const v = on ? 1 : 0;
      if (code === "KeyW" || code === "ArrowUp") i.move = v;
      else if (code === "KeyS" || code === "ArrowDown") i.move = -v;
      else if (code === "KeyA") i.strafe = -v;
      else if (code === "KeyD") i.strafe = v;
      else if (code === "ArrowLeft" || code === "KeyQ") i.turn = -v;
      else if (code === "ArrowRight" || code === "KeyE") i.turn = v;
      else if (code === "Space") i.lift = v;
      else if (code === "KeyC") i.lift = -v;
      else if (code.startsWith("Shift")) i.run = on;
      else return false;
      return true;
    };
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.code === "Escape") return leave();
      if (set(e.code, true)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => set(e.code, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exploring]);

  // ghaseet kar dekhna, click se wahan jao, scroll se qareeb / door
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    if (exploring) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d || !exploring) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    d.moved = true;
    earthRef.current?.look(-dx * 0.6, dy * 0.6);
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!exploring || d?.moved) return;
    const g = earthRef.current?.pick(e.clientX, e.clientY);
    const ea = earthRef.current;
    if (!g || !ea) return;
    const c = ea.where();
    const m = ea.mode() === "walk" ? "walk" : "fly";
    setInfo(null);
    ea.flyTo({ lat: g.lat, lon: g.lon, heading: c.heading, pitch: c.pitch, range: c.range, dur: 2.5 }, m);
  };
  const onWheel = (e: React.WheelEvent) => {
    if (!exploring) return;
    earthRef.current?.zoom(e.deltaY > 0 ? 1.15 : 0.87);
  };

  const cinematic = ready && !exploring;
  const byCity = useMemo(() => {
    const m = new Map<string, SocietyMeta[]>();
    for (const s of SOCIETY_REGISTRY) m.set(s.cityLabel, [...(m.get(s.cityLabel) ?? []), s]);
    return [...m.entries()].sort((a) => (a[0] === "Islamabad" ? -1 : 1));
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden bg-[#c9cdd2]">
      <canvas
        ref={canvasRef}
        aria-label="3D Islamabad"
        role="img"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onWheel={onWheel}
        // film jaisa rang: thora contrast, halki garmi
        style={{ filter: "contrast(1.06) saturate(1.08) sepia(0.06)" }}
        className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-[1500ms] ${ready ? "opacity-100" : "opacity-0"} ${exploring ? "cursor-pointer" : ""}`}
      />
      {/* vignette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.38)_100%)]" />

      {/* film ki kaali pattiyan (tour ke dauran) */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 bg-black transition-[height] duration-700 ${cinematic ? "h-[6%]" : "h-0"}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-black transition-[height] duration-700 ${cinematic ? "h-[6%]" : "h-0"}`} />

      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" aria-label="Loading Islamabad" />
        </div>
      )}

      {/* Film jaisa naam */}
      {caption && (
        <div key={caption.k} className="pointer-events-none absolute bottom-[16%] right-6 z-20 text-right text-white motion-safe:animate-[hero-fade_1.2s_ease-out_both] lg:right-12">
          <p className="font-display text-[clamp(1.6rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.01em] [text-shadow:0_4px_30px_rgba(0,0,0,0.6)]">{caption.t}</p>
          {caption.s && <p className="mt-2 text-[14px] font-medium uppercase tracking-[0.2em] text-white/85 [text-shadow:0_2px_12px_rgba(0,0,0,0.7)]">{caption.s}</p>}
        </div>
      )}

      {/* Society pins */}
      {SOCIETY_REGISTRY.filter((s) => pins[s.slug]).map((s) => (
        <button
          key={s.slug}
          type="button"
          ref={(el) => {
            if (el) pinRefs.current.set(s.slug, el);
            else pinRefs.current.delete(s.slug);
          }}
          onClick={() => goSociety(s)}
          style={{ opacity: 0 }}
          className="absolute left-0 top-0 z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 py-1 pl-1 pr-3 text-[12.5px] font-semibold text-night shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] hover:bg-white"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white">
            <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />
          </span>
          {s.name}
        </button>
      ))}

      {/* Tour ke dauran ke buttons */}
      {ready && !exploring && (
        <div className="absolute bottom-[calc(6%+16px)] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-night/70 p-1 ring-1 ring-white/20 backdrop-blur-md lg:left-auto lg:right-8 lg:translate-x-0">
          <button type="button" onClick={enter} className="flex h-11 items-center gap-2 rounded-full bg-brand-500 px-4 text-[14px] font-semibold text-white hover:bg-brand-600">
            <FontAwesomeIcon icon={faPlaneUp} className="h-4 w-4" />
            <span className="max-sm:hidden">Explore Islamabad</span>
            <span className="sm:hidden">Explore</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setExplore(true);
              setList(true);
            }}
            className="flex h-11 items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold text-white/90 hover:bg-white/15"
          >
            <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4" />
            Societies
          </button>
          <button type="button" onClick={onSeasonHeights} className="flex h-11 items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold text-white/90 hover:bg-white/15">
            <FontAwesomeIcon icon={faBuilding} className="h-4 w-4" />
            <span className="max-sm:hidden">Season Heights</span>
            <span className="sm:hidden">Project</span>
          </button>
        </div>
      )}

      {exploring && (
        <>
          {/* upar: wapas, walk / fly, societies */}
          <div className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full bg-night/75 p-1 ring-1 ring-white/20 backdrop-blur-md sm:left-6 sm:top-6">
            <button type="button" onClick={leave} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13.5px] font-semibold text-night hover:bg-white/90">
              <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
              Back
            </button>
            {(["fly", "walk"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => free(m)}
                className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold ${mode === m ? "bg-brand-500 text-white" : "text-white/85 hover:bg-white/15"}`}
              >
                <FontAwesomeIcon icon={m === "walk" ? faPersonWalking : faPlaneUp} className="h-4 w-4" />
                {m === "walk" ? "Walk" : "Fly"}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={list}
              onClick={() => setList((v) => !v)}
              className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold ${list ? "bg-white text-night" : "text-white/85 hover:bg-white/15"}`}
            >
              <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4" />
              Societies
            </button>
          </div>

          {/* mashhoor jaghen */}
          <nav aria-label="Famous places" className="absolute inset-x-0 top-[62px] z-20 flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:left-auto sm:right-6 sm:top-6 sm:px-0">
            {LANDMARKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => goLandmark(l.id)}
                className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-white/95 pl-1.5 pr-3.5 text-[13px] font-semibold text-night shadow-[0_8px_24px_-10px_rgba(0,0,0,0.6)] hover:bg-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-night text-white">
                  <FontAwesomeIcon icon={LANDMARK_ICON[l.id] ?? faLandmark} className="h-3.5 w-3.5" />
                </span>
                {l.label}
              </button>
            ))}
          </nav>

          {!list && !info && <Pad earthRef={earthRef} fly={mode === "fly"} />}

          {list && (
            <SocietyList
              groups={byCity}
              busy={busy}
              onPick={goSociety}
              onClose={() => setList(false)}
            />
          )}

          {info && <SocietyInfo info={info} onClose={() => setInfo(null)} onWalk={() => free("walk")} onNext={() => {
            const i = SOCIETY_REGISTRY.findIndex((s) => s.slug === info.meta.slug);
            goSociety(SOCIETY_REGISTRY[(i + 1) % SOCIETY_REGISTRY.length]);
          }} />}

          {busy && !list && (
            <div className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-night/80 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-md">Finding the location...</div>
          )}
          {missing && (
            <div role="alert" className="absolute left-1/2 top-1/2 z-30 w-[min(90vw,320px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-4 text-night shadow-xl">
              <p className="text-[15px] font-semibold">{missing.name}</p>
              <p className="mt-1 text-[13.5px] text-night/70">We could not find this society on the map yet. Its page has the location and payment plans.</p>
              <div className="mt-3 flex gap-2">
                <Link href={`/societies/${missing.slug}`} className="flex h-10 flex-1 items-center justify-center rounded-xl bg-brand-500 text-[13.5px] font-semibold text-white">Open page</Link>
                <button type="button" onClick={() => setMissing(null)} className="h-10 rounded-xl px-4 text-[13.5px] font-semibold text-night/70 hover:bg-night/5">Close</button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Google ka credit (zaroori) */}
      {ready && (
        <p className="pointer-events-none absolute bottom-1 left-2 z-20 max-w-[70%] truncate text-[10.5px] text-white/85 [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
          <span className="font-semibold">Google</span>
          {credits ? ` · ${credits}` : ""}
        </p>
      )}
    </div>
  );
}

/** Bare teer: aage / peeche / mudo, aur fly me upar / neeche. Dabaye rakho to chalte raho. */
function Pad({ earthRef, fly }: { earthRef: React.RefObject<Earth | null>; fly: boolean }) {
  const hold = (k: "move" | "turn" | "lift", v: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const i = earthRef.current?.input;
      if (i) i[k] = v;
    },
    onPointerUp: () => earthRef.current && (earthRef.current.input[k] = 0),
    onPointerCancel: () => earthRef.current && (earthRef.current.input[k] = 0),
    onLostPointerCapture: () => earthRef.current && (earthRef.current.input[k] = 0),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const btn =
    "flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl bg-white/90 text-night shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] active:bg-brand-500 active:text-white sm:h-16 sm:w-16";
  return (
    <>
      <div className="absolute bottom-6 left-1/2 z-20 grid -translate-x-1/2 grid-cols-3 gap-1.5 sm:bottom-8" role="group" aria-label="Move">
        <span />
        <button type="button" aria-label="Go forward" className={btn} {...hold("move", 1)}>
          <FontAwesomeIcon icon={faArrowUp} className="h-6 w-6" />
        </button>
        <span />
        <button type="button" aria-label="Turn left" className={btn} {...hold("turn", -1)}>
          <FontAwesomeIcon icon={faArrowRotateLeft} className="h-6 w-6" />
        </button>
        <button type="button" aria-label="Go back" className={btn} {...hold("move", -1)}>
          <FontAwesomeIcon icon={faArrowDown} className="h-6 w-6" />
        </button>
        <button type="button" aria-label="Turn right" className={btn} {...hold("turn", 1)}>
          <FontAwesomeIcon icon={faArrowRotateRight} className="h-6 w-6" />
        </button>
      </div>
      <div className="absolute bottom-6 right-3 z-20 flex flex-col gap-1.5 sm:bottom-8 sm:right-6" role="group" aria-label={fly ? "Height" : "Speed"}>
        {fly ? (
          <>
            <button type="button" aria-label="Fly up" className={btn} {...hold("lift", 1)}>
              <FontAwesomeIcon icon={faChevronUp} className="h-6 w-6" />
            </button>
            <button type="button" aria-label="Fly down" className={btn} {...hold("lift", -1)}>
              <FontAwesomeIcon icon={faChevronDown} className="h-6 w-6" />
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-label="Run"
            className={btn}
            onPointerDown={() => earthRef.current && (earthRef.current.input.run = true)}
            onPointerUp={() => earthRef.current && (earthRef.current.input.run = false)}
            onPointerLeave={() => earthRef.current && (earthRef.current.input.run = false)}
          >
            <FontAwesomeIcon icon={faPersonRunning} className="h-6 w-6" />
          </button>
        )}
      </div>
    </>
  );
}

/** Saari societies: dhoondo, chuno, camera wahan */
export function SocietyList({
  groups,
  busy,
  onPick,
  onClose,
}: {
  groups: [string, SocietyMeta[]][];
  busy: string | null;
  onPick: (s: SocietyMeta) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const f = q.trim().toLowerCase();
  return (
    <div className="absolute inset-x-3 bottom-3 top-[112px] z-30 flex flex-col rounded-2xl bg-white text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:top-24 sm:w-[340px]">
      <div className="flex items-center gap-2 border-b border-night/10 p-3">
        <label className="flex h-10 flex-1 items-center gap-2 rounded-xl bg-night/[0.05] px-3">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5 text-night/50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a society" className="w-full bg-transparent text-[14px] outline-none placeholder:text-night/45" />
        </label>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-night/60 hover:bg-night/5">
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-2">
        {groups.map(([city, items]) => {
          const shown = items.filter((s) => !f || s.name.toLowerCase().includes(f));
          if (!shown.length) return null;
          return (
            <div key={city} className="mb-2">
              <p className="px-2 pb-1 pt-2 text-[12px] font-semibold text-night/55">{city}</p>
              {shown.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => onPick(s)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-night/[0.05]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
                    <FontAwesomeIcon icon={busy === s.slug ? faRoute : faLocationDot} className={`h-4 w-4 ${busy === s.slug ? "animate-pulse" : ""}`} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold">{s.name}</span>
                    <span className="block truncate text-[12.5px] text-night/60">From {s.startsFrom.value}</span>
                  </span>
                  <FontAwesomeIcon icon={faPlaneUp} className="h-3.5 w-3.5 text-night/35" />
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Society par pohanch kar: saari zaroori maloomat */
export function SocietyInfo({
  info,
  onClose,
  onWalk,
  onNext,
}: {
  info: { meta: SocietyMeta; full: Society | null; pin: Pin };
  onClose: () => void;
  onWalk: () => void;
  onNext: () => void;
}) {
  const { meta, full, pin } = info;
  return (
    <div className="absolute inset-x-3 bottom-3 z-30 flex max-h-[60%] flex-col rounded-2xl bg-white text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:top-24 sm:max-h-none sm:w-[360px]">
      <div className="flex items-start gap-2 border-b border-night/10 p-4">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-brand-700">Society, {meta.cityLabel}</p>
          <p className="text-[20px] font-bold leading-tight">{meta.name}</p>
          <p className="mt-1 text-[12px] text-night/55">
            {pin.src === "exact" ? "Exact location" : pin.src === "osm" ? "Location from OpenStreetMap" : "Location from Google Maps"}
            {pin.address ? `: ${pin.address}` : ""}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-night/60 hover:bg-night/5">
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4">
        <dl className="grid grid-cols-2 gap-2 text-[13px]">
          <div className="rounded-xl bg-night/[0.04] p-2.5">
            <dt className="text-night/55">Starts from</dt>
            <dd className="mt-0.5 font-semibold">{meta.startsFrom.value}</dd>
            <dd className="text-[12px] text-night/55">{meta.startsFrom.label}</dd>
          </div>
          <div className="rounded-xl bg-night/[0.04] p-2.5">
            <dt className="text-night/55">NOC</dt>
            <dd className="mt-0.5 font-semibold leading-snug">{meta.nocLabel}</dd>
          </div>
          <div className="col-span-2 rounded-xl bg-night/[0.04] p-2.5">
            <dt className="text-night/55">Plot sizes</dt>
            <dd className="mt-0.5 font-semibold leading-snug">{meta.sizes}</dd>
          </div>
        </dl>
        {full?.location?.driveTimes && (
          <ul className="mt-3 grid grid-cols-2 gap-1.5">
            {full.location.driveTimes.slice(0, 6).map((d) => (
              <li key={d.label} className="rounded-xl border border-night/10 p-2 text-[12.5px] leading-snug">
                <strong className="block text-[14px]">{d.time}</strong>
                {d.label}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[13.5px] leading-relaxed text-night/75">{meta.cardSummary}</p>
      </div>
      <div className="grid grid-cols-3 gap-2 border-t border-night/10 p-3">
        <Link href={`/societies/${meta.slug}`} className="col-span-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 text-[14px] font-semibold text-white hover:bg-brand-600">
          Payment plans and details
          <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
        </Link>
        <button type="button" onClick={onWalk} className="col-span-1 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-night/[0.06] text-[13px] font-semibold hover:bg-night/10">
          <FontAwesomeIcon icon={faPersonWalking} className="h-3.5 w-3.5" />
          Walk
        </button>
        <button type="button" onClick={onNext} className="col-span-2 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-night/[0.06] text-[13px] font-semibold hover:bg-night/10">
          Next society
          <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}