// FILE PATH: features/projects/components/RoomWalk.tsx   (REPLACE)
// Apartment ke andar ki sair: har kamra 360 tasveer me, hamesha isi tarteeb se
// (kitchen, living, balcony, bedrooms, bathrooms). Tarteeb aur jagah plan.ts (walkStops) se aati hai.
//   - Mouse jidhar jaye, nazar udhar ghoomti hai. Pakar kar kheencho to poora ghoom jao. Phone par ungli se.
//   - Safed gol nishan = cheez ki detail (counter, bistar, almari ka naap). Narangi = agle kamre ka darwaza.
//   - Kone me naqsha: aap kahan khare hain aur kis taraf dekh rahe hain.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faChevronLeft, faChevronRight, faCompress, faExpand } from "@fortawesome/free-solid-svg-icons";
import type { UnitType } from "@/lib/constants/projects";
import { doorsFor, floorFinish, planFurniture, planWalls, type FurnitureItem, type WalkStop } from "../plan";

const EYE = 1.5; // aankh ki oonchai (render bhi isi oonchai se)
const PAD = 0.3; // plan ki tasveer ke gird khali jagah (meter)
const ft = (m: number) => Math.round(m * 3.281);

export interface Spot {
  key: string;
  x: number;
  y: number;
  h: number;
  label: string;
  /** Detail nishan me naap, darwaze me agla kamra */
  note?: string;
  to?: number;
}

const ITEM: Partial<Record<FurnitureItem["kind"], { label: string; h: number; note: (f: FurnitureItem) => string }>> = {
  bed: { label: "Bed", h: 0.75, note: (f) => `${ft(Math.min(f.w, f.d))} x ${ft(Math.max(f.w, f.d))} ft bed fits here` },
  wardrobe: { label: "Wardrobe", h: 1.5, note: (f) => `${ft(Math.max(f.w, f.d))} ft wide, floor to 8 ft high` },
  sofa: { label: "Sofa", h: 0.8, note: (f) => `${ft(Math.max(f.w, f.d))} ft sofa fits here` },
  tvUnit: { label: "TV wall", h: 1.3, note: (f) => `${ft(Math.max(f.w, f.d))} ft TV wall with cabinet` },
  diningTable: { label: "Dining table", h: 0.85, note: (f) => (f.w > 1.3 ? "Room for a family dining table" : "Room for a small dining table") },
  counter: { label: "Kitchen counter", h: 0.95, note: (f) => `${ft(Math.max(f.w, f.d))} ft counter with hob, sink and cabinets above` },
  fridge: { label: "Fridge", h: 1.3, note: () => "Space for a full size fridge" },
  island: { label: "Kitchen island", h: 0.95, note: (f) => `${ft(Math.max(f.w, f.d))} ft island with two seats` },
  vanity: { label: "Wash basin", h: 0.95, note: () => "Basin with cabinet and lit mirror" },
  toilet: { label: "Commode", h: 0.5, note: () => "Wall hung commode" },
  shower: { label: "Shower", h: 1.2, note: (f) => `${ft(Math.max(f.w, f.d))} x ${ft(Math.min(f.w, f.d))} ft shower with glass` },
};

/** Do nuqton ke beech deewar aati hai? (darwaze khule hain, sheesha rukawat nahi) */
function blocked(t: UnitType, ax: number, ay: number, bx: number, by: number) {
  return planWalls(t).some((w) => {
    if (w.kind === "glass") return false;
    const horiz = Math.abs(w.y1 - w.y2) < 0.001;
    if (horiz) {
      if ((ay - w.y1) * (by - w.y1) >= 0) return false;
      const x = ax + ((bx - ax) * (w.y1 - ay)) / (by - ay);
      return x > w.x1 - 0.05 && x < w.x2 + 0.05;
    }
    if ((ax - w.x1) * (bx - w.x1) >= 0) return false;
    const y = ay + ((by - ay) * (w.x1 - ax)) / (bx - ax);
    return y > w.y1 - 0.05 && y < w.y2 + 0.05;
  });
}

export function spotsFor(t: UnitType, stops: WalkStop[], i: number): Spot[] {
  const s = stops[i];
  const out: Spot[] = [];
  const roomOf = (st: WalkStop) => t.rooms.find((r) => r.label === st.label);
  const here = roomOf(s);
  const inside = (r: { x: number; y: number; w: number; d: number }, x: number, y: number) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.d;

  // 1) Isi kamre ki cheezein
  if (here)
    planFurniture(t).forEach((f, k) => {
      const meta = ITEM[f.kind];
      const cx = f.x + f.w / 2;
      const cy = f.y + f.d / 2;
      if (meta && inside(here, cx, cy)) out.push({ key: `i${k}`, x: cx, y: cy, h: meta.h, label: meta.label, note: meta.note(f) });
    });

  // 2) Dosre kamron ke darwaze (jo yahan se nazar aate hain)
  const doors = doorsFor(t).filter((d) => d.at > 0.01);
  const centre = (d: (typeof doors)[number]) => (d.axis === "h" ? { x: (d.from + d.to) / 2, y: d.at } : { x: d.at, y: (d.from + d.to) / 2 });
  const doorOf = (st: WalkStop) => {
    const r = roomOf(st);
    if (!r || st.kind === "kitchen" || st.kind === "living") return null;
    const d = doors.find((o) => {
      const c = centre(o);
      return o.axis === "h"
        ? (Math.abs(o.at - r.y) < 0.02 || Math.abs(o.at - r.y - r.d) < 0.02) && c.x > r.x && c.x < r.x + r.w && !(st.kind === "bed" && t.rooms.some((b) => b.kind === "bath" && b !== r && Math.abs(b.y + b.d - o.at) < 0.02 && c.x > b.x && c.x < b.x + b.w))
        : (Math.abs(o.at - r.x) < 0.02 || Math.abs(o.at - r.x - r.w) < 0.02) && c.y > r.y && c.y < r.y + r.d;
    });
    return d ? centre(d) : null;
  };
  let exit = false;
  stops.forEach((st, k) => {
    if (k === i) return;
    const p = doorOf(st) ?? (st.kind === "balcony" ? { x: st.x, y: t.d } : { x: st.x, y: st.y });
    const len = Math.hypot(p.x - s.x, p.y - s.y) || 1;
    // Darwaze ke bilkul saamne tak dekho (deewar me phanse nahi)
    const near = { x: p.x + ((s.x - p.x) / len) * 0.12, y: p.y + ((s.y - p.y) / len) * 0.12 };
    if (blocked(t, s.x, s.y, near.x, near.y)) return;
    out.push({ key: `d${k}`, x: p.x, y: p.y, h: doorOf(st) ? 1.05 : 0.35, label: st.label, to: k });
    exit = true;
  });
  // 3) Band kamra: apna darwaza, wapas living me
  const own = doorOf(s);
  const living = stops.findIndex((x) => x.kind === "living");
  if (own && living >= 0 && living !== i && !(exit && out.some((o) => o.to === living))) out.push({ key: "exit", x: own.x, y: own.y, h: 1.05, label: stops[living].label, to: living });
  return out;
}

/** Upar se plan ki tasveer (minimap aur floor plan dono) */
export function planImage(t: UnitType) {
  return { src: `${t.walk}/plan.webp`, x: -PAD, y: -PAD, w: t.w + PAD * 2, h: t.d + (t.balcony ? 1.7 : 0) + PAD * 2 };
}

export default function RoomWalk({ type, stops, index, onIndex }: { type: UnitType; stops: WalkStop[]; index: number; onIndex: (i: number) => void }) {
  const stop = stops[index] ?? stops[0];
  const spots = useMemo(() => spotsFor(type, stops, index), [type, stops, index]);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spotEls = useRef(new Map<string, HTMLElement>());
  const coneEl = useRef<SVGGElement>(null);
  const api = useRef<{ show: (src: string, stop: WalkStop) => void } | null>(null);
  const spotsRef = useRef<{ spots: Spot[]; stop: WalkStop }>({ spots, stop });
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [openSpot, setOpenSpot] = useState<string | null>(null);
  const [full, setFull] = useState(false);

  useEffect(() => {
    spotsRef.current = { spots, stop };
  }, [spots, stop]);

  /* ---------- 360 scene: ek dafa banta hai, kamra badle to sirf tasveer badalti hai ---------- */
  useEffect(() => {
    const cv = canvas.current;
    const box = wrap.current;
    if (!cv || !box) return;
    let gone = false;
    let cleanup = () => {};
    import("three")
      .then((THREE) => {
        if (gone) return;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 50);
        // Render me upar aur neeche ka 15% nahi hai (chhat aur paon ke bilkul neeche)
        const geo = new THREE.SphereGeometry(10, 72, 40, 0, Math.PI * 2, Math.PI * 0.15, Math.PI * 0.7);
        geo.scale(-1, 1, 1);
        geo.rotateY(-Math.PI / 2);
        const mat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
        const ball = new THREE.Mesh(geo, mat);
        ball.visible = false;
        scene.add(ball);
        const loader = new THREE.TextureLoader();
        const cache = new Map<string, Promise<import("three").Texture>>();
        const load = (src: string) => {
          let p = cache.get(src);
          if (!p) {
            p = loader.loadAsync(src).then((tx) => {
              tx.colorSpace = THREE.SRGBColorSpace;
              tx.wrapS = THREE.RepeatWrapping;
              tx.generateMipmaps = false;
              tx.minFilter = THREE.LinearFilter;
              tx.anisotropy = 1;
              return tx;
            });
            cache.set(src, p);
          }
          return p;
        };

        // yaw / pitch: base (kheenchne se) + lean (mouse kidhar hai)
        let yaw = 0;
        let pitch = -0.08;
        let leanX = 0;
        let leanY = 0;
        let curYaw = 0;
        let curPitch = -0.08;
        let zoom = 1; // kamra badalte waqt aage barhne ka ehsaas
        let zoomTo = 1;
        let baseFov = 70;
        let raf = 0;
        let dirty = true;
        const v = new THREE.Vector3();

        const size = () => {
          const r = box.getBoundingClientRect();
          renderer.setSize(r.width, r.height, false);
          camera.aspect = r.width / Math.max(1, r.height);
          baseFov = camera.aspect < 0.9 ? 82 : camera.aspect < 1.3 ? 76 : 66;
          dirty = true;
        };
        const ro = new ResizeObserver(size);
        ro.observe(box);
        size();

        const frame = () => {
          raf = requestAnimationFrame(frame);
          const lim = THREE.MathUtils.degToRad(62 - baseFov / 2);
          pitch = Math.max(-lim, Math.min(lim, pitch));
          const ty = yaw + leanX;
          const tp = Math.max(-lim, Math.min(lim, pitch + leanY));
          const dy = ty - curYaw;
          const dp = tp - curPitch;
          const dz = zoomTo - zoom;
          if (!dirty && Math.abs(dy) < 0.0003 && Math.abs(dp) < 0.0003 && Math.abs(dz) < 0.001) return;
          dirty = false;
          curYaw += dy * 0.12;
          curPitch += dp * 0.12;
          zoom += dz * 0.14;
          camera.fov = baseFov * zoom;
          camera.updateProjectionMatrix();
          camera.lookAt(Math.sin(curYaw) * Math.cos(curPitch), Math.sin(curPitch), -Math.cos(curYaw) * Math.cos(curPitch));
          camera.updateMatrixWorld();
          renderer.render(scene, camera);
          // Nishan apni jagah par
          const { spots: list, stop: st } = spotsRef.current;
          const w = box.clientWidth;
          const h = box.clientHeight;
          for (const s of list) {
            const el = spotEls.current.get(s.key);
            if (!el) continue;
            v.set(s.x - st.x, s.h - EYE, s.y - st.y).project(camera);
            const on = v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.92;
            el.style.visibility = on ? "visible" : "hidden";
            if (on) el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
          }
          coneEl.current?.setAttribute("transform", `translate(${st.x} ${st.y}) rotate(${THREE.MathUtils.radToDeg(curYaw)})`);
        };
        frame();

        let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
        const down = (e: PointerEvent) => {
          drag = { x: e.clientX, y: e.clientY, yaw, pitch };
          cv.setPointerCapture(e.pointerId);
          setOpenSpot(null);
        };
        const move = (e: PointerEvent) => {
          if (drag) {
            const k = THREE.MathUtils.degToRad(baseFov) / Math.max(1, cv.clientHeight);
            yaw = drag.yaw - (e.clientX - drag.x) * k * 1.25;
            pitch = drag.pitch + (e.clientY - drag.y) * k;
          } else if (e.pointerType === "mouse") {
            const r = box.getBoundingClientRect();
            leanX = ((e.clientX - r.left) / r.width - 0.5) * 1.3;
            leanY = -((e.clientY - r.top) / r.height - 0.5) * 0.5;
          }
        };
        const up = () => {
          drag = null;
        };
        const leave = () => {
          if (!drag) {
            yaw += leanX; // jahan dekh rahe the wahin ruko
            leanX = 0;
            leanY = 0;
          }
        };
        const key = (e: KeyboardEvent) => {
          if (e.key === "ArrowLeft") yaw -= 0.35;
          else if (e.key === "ArrowRight") yaw += 0.35;
          else return;
          e.preventDefault();
        };
        cv.addEventListener("pointerdown", down);
        box.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
        box.addEventListener("pointerleave", leave);
        cv.addEventListener("keydown", key);

        let token = 0;
        api.current = {
          show: (src, st) => {
            const y = yawTo(st);
            const down = st.kind === "bath" ? -0.24 : -0.08; // chhota bath: basin aur commode neeche hain
            const my = ++token;
            const first = !ball.visible;
            if (!first) zoomTo = 0.72;
            setState("loading");
            const wait = new Promise((r) => setTimeout(r, first ? 0 : 260));
            Promise.all([load(src), wait])
              .then(([tx]) => {
                if (gone || my !== token) return;
                mat.map = tx;
                mat.needsUpdate = true;
                ball.visible = true;
                yaw = y;
                curYaw = y - 0.35;
                leanX = 0;
                leanY = 0;
                pitch = down;
                zoom = 1.12;
                zoomTo = 1;
                dirty = true;
                setState("ready");
              })
              .catch((e) => {
                console.error("[room-walk]", src, e);
                if (my === token) setState("error");
              });
          },
        };
        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          cv.removeEventListener("pointerdown", down);
          box.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          box.removeEventListener("pointerleave", leave);
          cv.removeEventListener("keydown", key);
          cache.forEach((p) => p.then((tx) => tx.dispose()).catch(() => {}));
          geo.dispose();
          mat.dispose();
          renderer.dispose();
          api.current = null;
        };
        const { stop: st } = spotsRef.current;
        api.current.show(srcRef.current, st);
      })
      .catch((e) => {
        console.error("[room-walk]", e);
        setState("error");
      });
    return () => {
      gone = true;
      cleanup();
    };
  }, []);

  const src = `${type.walk}/${stop.id}.webp`;
  const srcRef = useRef(src);
  useEffect(() => {
    srcRef.current = src;
    setOpenSpot(null);
    api.current?.show(src, stop);
    // Agla kamra pehle se mangwa lo
    const next = stops[index + 1];
    if (next) {
      const im = new Image();
      im.src = `${type.walk}/${next.id}.webp`;
    }
  }, [src, stop, stops, index, type.walk]);

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrap.current?.requestFullscreen?.().catch(() => {});
  }, []);
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);

  const plan = planImage(type);
  const next = stops[index + 1];
  const finish = stop.kind === "balcony" ? "Outdoor tile floor" : floorFinish(stop.kind === "living" ? "living" : stop.kind) === "wood" ? "Wood floor" : "Tile floor";

  return (
    <div ref={wrap} className="relative h-full min-h-[420px] select-none overflow-hidden bg-[#cbb9a2]">
      <canvas
        ref={canvas}
        tabIndex={0}
        className="absolute inset-0 block h-full w-full cursor-grab touch-pan-y outline-none active:cursor-grabbing"
        aria-label={`Inside view of the ${stop.label}. Drag to look around.`}
      />
      <div className={`pointer-events-none absolute inset-0 bg-[#1a1410] transition-opacity duration-300 ${state === "loading" ? "opacity-60" : "opacity-0"}`} />
      {state === "error" && <p className="absolute inset-0 flex items-center justify-center bg-[#121620] p-6 text-center text-[14px] text-white/80">This room could not load. Check the connection and try another room.</p>}

      {/* Nishan */}
      {spots.map((s) => {
        const open = openSpot === s.key;
        return (
          <div
            key={`${stop.id}-${s.key}`}
            ref={(el) => {
              if (el) spotEls.current.set(s.key, el);
              else spotEls.current.delete(s.key);
            }}
            className={`absolute left-0 top-0 ${open ? "z-20" : "z-10"}`}
            style={{ visibility: "hidden" }}
          >
            {s.to != null ? (
              <button
                type="button"
                onClick={() => onIndex(s.to!)}
                className="flex h-10 -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-brand-500 pl-4 pr-3.5 text-[13.5px] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(0,0,0,0.6)] transition-colors hover:bg-brand-600"
              >
                {s.label}
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </button>
            ) : (
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${s.label}. ${s.note ?? ""}`}
                onMouseEnter={() => setOpenSpot(s.key)}
                onMouseLeave={() => setOpenSpot(null)}
                onFocus={() => setOpenSpot(s.key)}
                onBlur={() => setOpenSpot(null)}
                onClick={() => setOpenSpot(s.key)}
                className="group relative flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center outline-none"
              >
                <span className={`rounded-full border-2 border-white bg-white/35 shadow-[0_2px_10px_rgba(0,0,0,0.45)] transition-all duration-200 ${open ? "h-6 w-6 bg-white" : "h-4 w-4"}`} />
                {open && (
                  <span className="absolute bottom-[calc(100%-2px)] left-1/2 w-max max-w-[220px] -translate-x-1/2 rounded-xl bg-white px-3.5 py-2.5 text-left text-ink shadow-xl">
                    <span className="block text-[14px] font-bold leading-tight">{s.label}</span>
                    {s.note && <span className="mt-0.5 block text-[13px] leading-snug text-neutral-600">{s.note}</span>}
                  </span>
                )}
              </button>
            )}
          </div>
        );
      })}

      {/* Naqsha */}
      <div className="absolute right-3 top-3 z-20 w-[104px] overflow-hidden rounded-xl bg-[#1b2437] p-1.5 shadow-lg ring-1 ring-white/20 sm:w-[168px] sm:p-2">
        <svg viewBox={`${plan.x} ${plan.y} ${plan.w} ${plan.h}`} className="block w-full" role="img" aria-label={`You are in the ${stop.label}`}>
          <image href={plan.src} x={plan.x} y={plan.y} width={plan.w} height={plan.h} preserveAspectRatio="none" />
          {stops.map((s, i) => {
            const r = s.kind === "balcony" ? { x: type.balcony!.x, y: type.d, w: type.balcony!.w, d: 1.6 } : type.rooms.find((x) => x.label === s.label)!;
            return (
              <rect
                key={s.id}
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.d}
                onClick={() => onIndex(i)}
                className={`cursor-pointer transition-[fill] ${i === index ? "fill-[rgba(255,106,0,0.34)]" : "fill-transparent hover:fill-[rgba(255,255,255,0.28)]"}`}
              >
                <title>{s.label}</title>
              </rect>
            );
          })}
          <g ref={coneEl} pointerEvents="none">
            <path d="M0 0 L-1.25 -2 A2.4 2.4 0 0 1 1.25 -2 Z" fill="rgba(255,106,0,0.6)" />
            <circle r={0.34} fill="#ff6a00" stroke="#fff" strokeWidth={0.13} />
          </g>
        </svg>
      </div>

      {/* Neeche: kamre ka naam, naap, agla kamra */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pb-3 pt-16 sm:px-5 sm:pb-4 lg:pr-24">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
            <p className="text-[13px] font-medium text-white/85">
              Room {index + 1} of {stops.length}
            </p>
            <p className="font-display text-[22px] font-extrabold leading-tight sm:text-[28px]">{stop.label}</p>
            <p className="text-[13.5px] text-white/90">
              {ft(stop.w)} x {ft(stop.d)} ft. {finish}
            </p>
          </div>
          <div className="pointer-events-auto flex shrink-0 items-center gap-2">
            <button type="button" onClick={toggleFull} aria-label={full ? "Exit full screen" : "Full screen"} className="hidden h-12 w-12 items-center justify-center rounded-xl bg-white/90 text-ink transition-colors hover:bg-white sm:flex">
              <FontAwesomeIcon icon={full ? faCompress : faExpand} className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={index === 0}
              aria-label="Previous room"
              onClick={() => onIndex(index - 1)}
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/90 text-ink transition-colors hover:bg-white disabled:opacity-40"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onIndex(next ? index + 1 : 0)}
              className="flex h-12 items-center gap-2.5 rounded-xl bg-brand-500 px-4 text-left text-white transition-colors hover:bg-brand-600 sm:px-5"
            >
              <span className="hidden text-[15px] font-semibold sm:inline">{next ? next.label : "Start again"}</span>
              <span className="text-[15px] font-semibold sm:hidden">{next ? "Next" : "Again"}</span>
              <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const yawTo = (s: WalkStop) => Math.atan2(s.lookX - s.x, -(s.lookY - s.y));