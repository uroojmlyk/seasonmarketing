// FILE PATH: features/city/components/CityStage.tsx   (REPLACE)
//
// Home hero ka 3D shehar. Page khulte hi film jaisa safar (Season Heights tak), phir shehar ke upar
// aahista chakkar.
//
// Asaan chalna (har koi samajh sake, parhna zaroori nahi):
// - Bare teer wale buttons: aage, peeche, baayen mudo, daayen mudo (dabaye rakho to chalte raho).
// - Zameen / sarak par click ya tap: khud wahan tak chal kar jata hai.
// - "Jao" buttons tasveer (icon) ke sath: Season Heights, gates, masjid, park, markaz, Lahore board.
//   Ek click aur camera ur kar wahan pohanch jata hai.
// - Mouse ya ungli ghaseet kar idhar udhar dekho. Keyboard (WASD / teer) bhi chalta hai, zaroori nahi.
//
// Season Heights: tower par click se "manzilen" wala hissa. Tower A / B, har manzil ka button (upar se
// neeche), camera us manzil ke saamne jata hai aur manzil narangi roshan hoti hai. Kitne flat khali hain,
// floor plan ka button, aur "Flat ke andar jao" (purana 3D safar: balcony se living room, kitchen, bedroom).
//
// Pehli screen Season Heights ka auto tour hai. CITY_AFTER second baad shehar ka tour khud shuru hota hai
// (ek hi dafa), taake koi shehar dekhe baghair na jaye. "Explore the city" dabao to foran. User button par
// ho, manzilen khole, ya "Back to Season Heights" dabaye to khud nahi badalta.
//
// Jahan 3D nahi chal sakta wahan onUnsupported() aur hero purana (HeroClassic) hi rehta hai.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowDown,
  faArrowRight,
  faArrowRotateLeft,
  faArrowRotateRight,
  faArrowUp,
  faBuilding,
  faChevronDown,
  faChevronLeft,
  faChevronUp,
  faDoorOpen,
  faHandPointer,
  faLayerGroup,
  faLocationDot,
  faMosque,
  faPersonWalking,
  faPlaneUp,
  faRoute,
  faShop,
  faTree,
  faXmark,
  faArchway,
  faMoon,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { getSocietyMeta } from "@/lib/constants/societies/registry";
import { floorUnits, getProject } from "@/lib/constants/projects";
import { HERO_RENDER } from "@/lib/constants/hero-media";
import type { CityControls } from "@/features/city/engine/controls";
import type { CityWorld, Landmark } from "@/features/city/engine/world";
import type { Quality } from "@/features/city/engine/config";

/** Kya yeh device 3D shehar chala sakta hai? */
export function cityCapable() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "")) return false;
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return false;
  }
  return true;
}

/** Laptop ka built-in (Intel) ya phone wala graphics: shuru hi halki quality se (atakne se bachao) */
function weakGpu() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /intel|mali|adreno|powervr|swiftshader|llvmpipe|microsoft basic/i.test(name);
  } catch {
    return false;
  }
}

const isTouch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

// ---- Season Heights ka model shehar me (world.ts / a_landmarks.py ke hisab se) ----
const SH = { z: 150.75, front: 161.75, podium: 9.2, floorH: 3.3, w: 26.6, d: 22.6 };
/** Tower A (22 manzil) baayen, Tower B (18) daayen, boulevard (junoob) se dekho to */
const TOWER_X: Record<string, number> = { A: 36, B: 84 };
const floorY = (f: number) => SH.podium + (f - 1) * SH.floorH;

/** "Jao" buttons: kahan khare hon aur kidhar dekhen (three coords) */
type Place = { id: string; label: string; icon: IconDefinition; p: [number, number, number]; l: [number, number, number] };
const PLACES: Place[] = [
  { id: "sh", label: "Season Heights", icon: faBuilding, p: [60, 1.7, 182], l: [60, 30, 150] },
  { id: "gates", label: "Society gates", icon: faArchway, p: [-516, 1.7, 211], l: [-516, 7, 226] },
  { id: "markaz", label: "Markaz", icon: faShop, p: [-60, 1.7, -60], l: [-60, 8, -82] },
  { id: "mosque", label: "Mosque", icon: faMosque, p: [180, 1.7, -27], l: [180, 12, -62] },
  { id: "park", label: "Park", icon: faTree, p: [-200, 1.7, 87], l: [-170, 4, 60] },
  { id: "lahore", label: "Lahore", icon: faRoute, p: [-760, 1.7, 166], l: [-760, 10, 182] },
];

/** Pehli screen ke kitne second baad shehar ka tour khud shuru ho */
const CITY_AFTER = 12;

type Card = { lm: Landmark };
type Floor = { tower: string; floor: number };

export default function CityStage({
  onUnsupported,
  onExploreChange,
  onGoInside,
  startWithFloors = false,
  onBack,
}: {
  onUnsupported: () => void;
  onExploreChange: (exploring: boolean) => void;
  /** Purana 3D safar (flat ke andar) dikhao */
  onGoInside: () => void;
  /** Khulte hi Season Heights ki manzilen (asli Islamabad se aaye hon to) */
  startWithFloors?: boolean;
  /** Asli Islamabad (Google 3D) par wapas */
  onBack?: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const worldRef = useRef<CityWorld | null>(null);
  const ctlRef = useRef<CityControls | null>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [mode, setMode] = useState<"walk" | "fly">("walk");
  const [card, setCard] = useState<Card | null>(null);
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [hint, setHint] = useState(true);
  /** tower = pehli screen (Season Heights ka auto tour), city = shehar ka tour (din / raat, walk / fly) */
  const [stage, setStage] = useState<"tower" | "city">("tower");
  const stageRef = useRef<"tower" | "city">("tower");
  stageRef.current = stage;
  /** Shehar ka tour khud shuru ho? (user ne khud kuch chun liya to nahi) */
  const [autoCity, setAutoCity] = useState(!startWithFloors);
  /** Mouse buttons par hai: us ke neeche se buttons na badlein */
  const [overButtons, setOverButtons] = useState(false);
  /** Raat pehle (shehar ki roshniyan), din ka option bhi */
  const [time, setTime] = useState<"night" | "day">("night");
  const [caption, setCaption] = useState<{ t: string; s?: string; k: number } | null>(null);
  const switchTime = (t: "night" | "day") => {
    setTime(t);
    worldRef.current?.setTime(t);
  };
  const [floor, setFloor] = useState<Floor | null>(null);
  const [tapAt, setTapAt] = useState<{ x: number; y: number; k: number } | null>(null);
  const exploringRef = useRef(false);
  const project = getProject(HERO_RENDER.projectSlug);

  // ---- duniya banao ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!cityCapable()) {
      onUnsupported();
      return;
    }
    let dead = false;
    let raf = 0;
    let visible = true;
    const small = window.innerWidth < 1024 || isTouch() || weakGpu();
    let quality: Quality = small ? "low" : "medium";

    (async () => {
      try {
        const [{ createCityWorld }, { CityControls }] = await Promise.all([
          import("@/features/city/engine/world"),
          import("@/features/city/engine/controls"),
        ]);
        const w = await createCityWorld(canvas, quality, (p) => !dead && setProgress(p));
        if (dead) return w.dispose();
        const ctl = new CityControls(w.camera, w.layout);
        ctl.onMoved = () => setHint(false);
        ctl.onCaption = (t, sub) => !dead && setCaption(t ? { t, s: sub, k: Date.now() } : null);
        w.setTime("night");
        setCaption({ t: "Season Heights", s: "Two towers in Islamabad, 22 and 18 floors", k: Date.now() });
        worldRef.current = w;
        ctlRef.current = ctl;
        setLandmarks(w.landmarks);
        setReady(true);
        drawMapBase(w);
        if (startWithFloors) setTimeout(() => showFloorRef.current?.({ tower: "A", floor: 12 }), 50);

        // raftaar dekh kar quality khud badlo (pehle 4 second ke baad, phir har 6 second)
        let last = performance.now();
        let frames = 0;
        let acc = 0;
        let checkAt = 4;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!visible || document.hidden) {
            last = performance.now();
            return;
          }
          const now = performance.now();
          const dt = (now - last) / 1000;
          last = now;
          ctl.update(dt);
          w.frame(dt);
          placeMarkers(w);
          drawMap(ctl);
          frames++;
          acc += dt;
          if (acc > checkAt) {
            const fps = frames / acc;
            frames = 0;
            acc = 0;
            checkAt = 6;
            const order: Quality[] = ["low", "medium", "high"];
            const i = order.indexOf(quality);
            if (fps < 30 && i > 0) quality = order[i - 1];
            else if (fps > 57 && i < 2 && !small) quality = order[i + 1];
            else return;
            w.setQuality(quality);
          }
        };
        raf = requestAnimationFrame(loop);
      } catch {
        if (!dead) onUnsupported();
      }
    })();

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.02 });
    if (wrapRef.current) io.observe(wrapRef.current);
    const onResize = () => worldRef.current?.resize();
    window.addEventListener("resize", onResize);
    const lost = (e: Event) => {
      e.preventDefault();
      dead = true;
      onUnsupported();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", lost);
      worldRef.current?.dispose();
      worldRef.current = null;
      ctlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- markers: har frame screen par jagah (React render ke baghair) ----
  const tmp = useRef<{ v: import("three").Vector3 } | null>(null);
  const floorRef = useRef<Floor | null>(null);
  floorRef.current = floor;
  const placeMarkers = (w: CityWorld) => {
    const el = wrapRef.current;
    if (!el) return;
    const W = el.clientWidth, H = el.clientHeight;
    const cam = w.camera;
    if (!tmp.current) tmp.current = { v: cam.position.clone() };
    const v = tmp.current.v;
    // qareeb wale pehle; jo label kisi doosre par chadhe wo chhupa do (screen saaf rahe)
    const list = w.landmarks.map((lm) => ({ lm, d: cam.position.distanceTo(lm.pos) })).sort((a, b) => a.d - b.d);
    const shown: { x: number; y: number }[] = [];
    let gates = 0;
    for (const { lm, d } of list) {
      const b = markerRefs.current.get(lm.id);
      if (!b) continue;
      const maxD = lm.kind === "project" ? 2400 : exploringRef.current ? 420 : 300;
      v.copy(lm.pos).project(cam);
      const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
      let on = !floorRef.current && d < maxD && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      // pehli screen par sirf Season Heights (societies ke naam shehar wale hisse me)
      if (stageRef.current === "tower" && !exploringRef.current && lm.kind !== "project") on = false;
      if (on && lm.kind !== "project") on = gates < 4 && !shown.some((p) => Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 34);
      if (!on) {
        b.style.opacity = "0";
        b.style.pointerEvents = "none";
        continue;
      }
      if (lm.kind !== "project") gates++;
      shown.push({ x, y });
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      b.style.opacity = d > maxD * 0.8 ? String(((maxD - d) / (maxD * 0.2)).toFixed(2)) : "1";
      b.style.pointerEvents = "auto";
    }
  };

  // ---- minimap ----
  const mapBase = useRef<HTMLCanvasElement | null>(null);
  const MAP_S = 0.16; // pixel per meter (base)
  const MAP_R = 1600;
  const drawMapBase = (w: CityWorld) => {
    const c = document.createElement("canvas");
    const S = Math.round(MAP_R * 2 * MAP_S);
    c.width = c.height = S;
    const g = c.getContext("2d");
    if (!g) return;
    const X = (x: number) => (x + MAP_R) * MAP_S, Y = (z: number) => (z + MAP_R) * MAP_S;
    g.fillStyle = "#cfd8c4";
    g.fillRect(0, 0, S, S);
    for (const b of w.layout.blocks) {
      g.fillStyle = b.kind === "park" ? "#a9c592" : b.kind === "houses" ? "#e7e1d4" : "#e9cfb4";
      g.fillRect(X(b.x0), Y(-b.y1), (b.x1 - b.x0) * MAP_S, (b.y1 - b.y0) * MAP_S);
    }
    g.fillStyle = "#ffffff";
    for (const r of w.layout.roads) g.fillRect(X(r.x0), Y(-r.y1), Math.max(1, (r.x1 - r.x0) * MAP_S), Math.max(1, (r.y1 - r.y0) * MAP_S));
    for (const lm of w.landmarks) {
      g.fillStyle = lm.kind === "project" ? "#ea6a12" : "#1d4ed8";
      g.beginPath();
      g.arc(X(lm.pos.x), Y(lm.pos.z), lm.kind === "project" ? 5 : 3, 0, Math.PI * 2);
      g.fill();
    }
    mapBase.current = c;
  };
  const drawMap = (ctl: CityControls) => {
    const c = mapRef.current, base = mapBase.current;
    if (!c || !base || !exploringRef.current) return;
    const g = c.getContext("2d");
    if (!g) return;
    const S = c.width;
    const { x, z, heading } = ctl.where();
    const zoom = 1.6;
    g.save();
    g.clearRect(0, 0, S, S);
    g.beginPath();
    g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2);
    g.clip();
    g.translate(S / 2, S / 2);
    g.scale(zoom, zoom);
    g.drawImage(base, -(x + MAP_R) * MAP_S, -(z + MAP_R) * MAP_S);
    g.restore();
    g.save();
    g.translate(S / 2, S / 2);
    g.rotate(heading);
    g.fillStyle = "#ea6a12";
    g.strokeStyle = "#fff";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -9);
    g.lineTo(6.5, 7);
    g.lineTo(0, 3.5);
    g.lineTo(-6.5, 7);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
  };

  // ---- explore shuru / band ----
  const setExploreState = useCallback(
    (on: boolean) => {
      exploringRef.current = on;
      setExploring(on);
      onExploreChange(on);
    },
    [onExploreChange],
  );
  const enter = useCallback(
    (m: "walk" | "fly" = "walk") => {
      const ctl = ctlRef.current;
      if (!ctl) return;
      ctl.startExplore(m);
      setMode(m);
      setExploreState(true);
      setCard(null);
      wrapRef.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [setExploreState],
  );
  const leave = useCallback(() => {
    if (onBack) return onBack();
    const ctl = ctlRef.current;
    if (!ctl) return;
    ctl.clearKeys();
    if (stageRef.current === "tower") ctl.startShowcase();
    else ctl.startTour(false);
    worldRef.current?.highlight(null);
    setFloor(null);
    setExploreState(false);
  }, [setExploreState, onBack]);

  // Pehli screen: camera tower ke gird, aur har 1.8 second ek manzil narangi roshan (neeche se upar),
  // naam ke sath kitne flat khali. Dono towers baari baari.
  useEffect(() => {
    if (!ready || exploring || stage !== "tower" || !project) return;
    let i = 0;
    const order: { tower: string; floor: number }[] = [];
    for (const t of project.towers) for (let f = t.firstResidentialFloor; f <= t.floors; f += 2) order.push({ tower: t.id, floor: f });
    const step = () => {
      const w = worldRef.current;
      // shehar par ja chuke hain to tower ka naam / roshni dobara na aaye
      if (!w || stageRef.current !== "tower" || exploringRef.current) return;
      const o = order[i++ % order.length];
      const tower = project.towers.find((t) => t.id === o.tower)!;
      const units = floorUnits(project, tower, o.floor);
      const free = units.filter((u) => u.status === "available").length;
      w.highlight({ x: TOWER_X[o.tower], y: floorY(o.floor) + SH.floorH / 2, z: SH.z, w: SH.w, h: SH.floorH * 0.94, d: SH.d });
      setCaption({ t: `${tower.name}, floor ${o.floor}`, s: free ? `${free} of ${units.length} flats free` : "All flats sold", k: Date.now() });
    };
    const first = setTimeout(step, 1800);
    const t = setInterval(step, 2600);
    return () => {
      clearTimeout(first);
      clearInterval(t);
      worldRef.current?.highlight(null);
    };
  }, [ready, exploring, stage, project]);

  const toCity = () => {
    stageRef.current = "city";
    setStage("city");
    worldRef.current?.highlight(null);
    setCaption(null);
    ctlRef.current?.startCityTour();
  };
  const toCityRef = useRef(toCity);
  toCityRef.current = toCity;
  const counting = ready && !exploring && stage === "tower" && autoCity && !overButtons;
  useEffect(() => {
    if (!counting) return;
    const t = setTimeout(() => toCityRef.current(), CITY_AFTER * 1000);
    return () => clearTimeout(t);
  }, [counting]);
  const toTower = () => {
    setAutoCity(false);
    setStage("tower");
    setCaption({ t: "Season Heights", s: "Two towers in Islamabad, 22 and 18 floors", k: Date.now() });
    ctlRef.current?.startShowcase();
  };

  // ---- Season Heights ki manzilen ----
  const showFloor = useCallback(
    (f: Floor) => {
      const ctl = ctlRef.current, w = worldRef.current;
      if (!ctl || !w) return;
      if (!exploringRef.current) setExploreState(true);
      setAutoCity(false);
      setCard(null);
      setFloor(f);
      const x = TOWER_X[f.tower], y = floorY(f.floor);
      w.highlight({ x, y: y + SH.floorH / 2, z: SH.z, w: SH.w, h: SH.floorH * 0.94, d: SH.d });
      // laptop: panel daayen, is liye tower screen ke baayen hisse me. mobile: panel neeche, manzil upar wale hisse me
      const wide = (wrapRef.current?.clientWidth ?? 0) >= 640;
      import("three").then((T) =>
        ctl.flyTo(
          new T.Vector3(x - 6, y + 5, SH.front + 58),
          new T.Vector3(wide ? x + 17 : x, wide ? y + 1.5 : y - 9, SH.z),
          "hold",
        ),
      );
    },
    [setExploreState],
  );
  const showFloorRef = useRef(showFloor);
  showFloorRef.current = showFloor;
  const closeFloors = useCallback(() => {
    worldRef.current?.highlight(null);
    setFloor(null);
    // pehli screen se aaye the: wapas Season Heights ke auto tour par
    if (stageRef.current === "tower") {
      setExploreState(false);
      ctlRef.current?.startShowcase();
      return;
    }
    const ctl = ctlRef.current;
    if (!ctl) return;
    const p = PLACES[0];
    import("three").then((T) => ctl.flyTo(new T.Vector3(...p.p), new T.Vector3(...p.l), "walk"));
    setMode("walk");
  }, [setExploreState]);

  const goPlace = useCallback(
    (pl: Place) => {
      const ctl = ctlRef.current;
      if (!ctl) return;
      if (!exploringRef.current) setExploreState(true);
      setCard(null);
      setHint(false);
      worldRef.current?.highlight(null);
      setFloor(null);
      setMode("walk");
      import("three").then((T) => ctl.flyTo(new T.Vector3(...pl.p), new T.Vector3(...pl.l), "walk"));
    },
    [setExploreState],
  );

  // keyboard sirf explore me (warna page scroll wagaira kharab na ho)
  useEffect(() => {
    if (!exploring) return;
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.code === "Escape") return leave();
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      ctlRef.current?.keyDown(e.code);
      if (e.code === "KeyF") setMode((m) => (m === "walk" ? "fly" : "walk"));
    };
    const up = (e: KeyboardEvent) => ctlRef.current?.keyUp(e.code);
    const blur = () => ctlRef.current?.clearKeys();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [exploring, leave]);

  // ---- canvas par click: building? warna zameen par us jagah tak chalo ----
  const pick = useCallback(async (cx: number, cy: number) => {
    const w = worldRef.current, el = canvasRef.current;
    if (!w || !el) return null;
    const THREE = await import("three");
    const r = el.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), w.camera);
    let best: Landmark | null = null;
    let bestD = Infinity;
    for (const lm of w.landmarks) {
      const hit = ray.intersectObject(lm.object, true)[0];
      if (hit && hit.distance < bestD) {
        bestD = hit.distance;
        best = lm;
      }
    }
    // zameen (y = 0) se takrane ki jagah
    let ground: import("three").Vector3 | null = null;
    if (ray.ray.direction.y < -0.01) {
      const t = -ray.ray.origin.y / ray.ray.direction.y;
      if (t > 0 && t < 700 && t < bestD) ground = ray.ray.at(t, new THREE.Vector3());
    }
    return { lm: ground ? null : best, ground };
  }, []);

  // ghaseet kar dekhna (mouse ya ungli). Halka sa click = chuno / wahan jao.
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    if (exploring) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !exploring) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    d.moved = true;
    setHint(false);
    ctlRef.current?.lookBy(dx, dy, e.pointerType === "touch" ? 0.005 : 0.0035);
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const onUp = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) return;
    const res = await pick(e.clientX, e.clientY);
    if (!res) return;
    if (res.lm) return openLandmark(res.lm);
    if (exploring && res.ground && !floor) {
      ctlRef.current?.goTo(res.ground);
      setHint(false);
      const r = wrapRef.current!.getBoundingClientRect();
      setTapAt({ x: e.clientX - r.left, y: e.clientY - r.top, k: Date.now() });
    }
  };

  const openLandmark = (lm: Landmark) => {
    // Season Heights: seedha manzilon wala hissa (Tower A ki darmiyani manzil se)
    if (lm.kind === "project") return showFloor({ tower: "A", floor: 12 });
    setCard({ lm });
  };

  const fly = mode === "fly";

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-label="3D city: Season Heights, society gates and the Islamabad boulevard at sunset"
        role="img"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"} ${exploring ? "cursor-pointer" : "cursor-default"}`}
      />

      {/* Load hote waqt patli line */}
      {!ready && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] bg-white/10" aria-hidden="true">
          <div className="h-full bg-brand-400 transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}

      {/* Zameen par tap ki jagah (chhota sa chakkar) */}
      {tapAt && (
        <span
          key={tapAt.k}
          aria-hidden="true"
          className="pointer-events-none absolute z-10 h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border-4 border-brand-400"
          style={{ left: tapAt.x, top: tapAt.y, animationIterationCount: 2 }}
        />
      )}

      {/* Markers (Season Heights, gates, Lahore board) */}
      {ready &&
        landmarks.map((lm) => (
          <button
            key={lm.id}
            type="button"
            ref={(el) => {
              if (el) markerRefs.current.set(lm.id, el);
              else markerRefs.current.delete(lm.id);
            }}
            onClick={() => openLandmark(lm)}
            style={{ opacity: 0 }}
            className={`absolute left-0 top-0 z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-1 pr-3 text-[12.5px] font-semibold shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] transition-colors ${
              lm.kind === "project" ? "bg-brand-500 text-white hover:bg-brand-600" : "bg-white/95 text-night hover:bg-white"
            }`}
          >
            <span className={`flex h-6 w-6 items-center justify-center rounded-full ${lm.kind === "project" ? "bg-white/20" : "bg-night/10"}`}>
              <FontAwesomeIcon icon={lm.kind === "project" ? faBuilding : lm.kind === "list" ? faRoute : faLocationDot} className="h-3 w-3" />
            </span>
            {lm.title}
          </button>
        ))}

      {/* Tour ke dauran: shehar me chalo, ya seedha building ki manzilen */}
      {ready && !exploring && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="absolute left-3 top-3 z-20 flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13.5px] font-semibold text-night shadow-lg hover:bg-white/90 sm:left-6 sm:top-6"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
          Back to Islamabad
        </button>
      )}
      {/* Film jaisa: tour ke dauran upar neeche kaali pattiyan aur jagah ka naam */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 bg-black transition-[height] duration-700 ${ready && !exploring ? "h-[5%]" : "h-0"}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-black transition-[height] duration-700 ${ready && !exploring ? "h-[5%]" : "h-0"}`} />
      {ready && !exploring && caption && (
        <div key={caption.k} className="pointer-events-none absolute right-6 top-[18%] z-20 text-right text-white motion-safe:animate-[hero-fade_1.2s_ease-out_both] max-lg:hidden lg:right-10">
          <p className="font-display text-[clamp(1.6rem,2.8vw,2.6rem)] font-bold leading-none [text-shadow:0_4px_30px_rgba(0,0,0,0.7)]">{caption.t}</p>
          {caption.s && <p className="mt-2 text-[13px] font-medium uppercase tracking-[0.2em] text-white/80 [text-shadow:0_2px_12px_rgba(0,0,0,0.7)]">{caption.s}</p>}
        </div>
      )}

      {/* Neeche ke bare buttons (tasveer ke sath, parhe baghair samajh aaye) + din / raat */}
      {ready && !exploring && (
        <div
          onPointerEnter={(e) => e.pointerType === "mouse" && setOverButtons(true)}
          onPointerLeave={() => setOverButtons(false)}
          className="absolute bottom-[calc(5%+12px)] left-1/2 z-20 w-[min(94vw,520px)] -translate-x-1/2 lg:bottom-[96px] lg:left-auto lg:right-8 lg:translate-x-0"
        >
          <style>{"@keyframes city-next{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div role="group" aria-label="Day or night" className="inline-flex rounded-full bg-night/75 p-1 ring-1 ring-white/20 backdrop-blur-md">
              {(["night", "day"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={time === t}
                  onClick={() => switchTime(t)}
                  className={`flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${time === t ? "bg-white text-night" : "text-white/85 hover:text-white"}`}
                >
                  <FontAwesomeIcon icon={t === "night" ? faMoon : faSun} className="h-3.5 w-3.5" />
                  {t === "night" ? "Night" : "Day"}
                </button>
              ))}
            </div>
            {stage === "city" && (
              <button
                type="button"
                onClick={toTower}
                className="flex h-9 items-center gap-1.5 rounded-full bg-night/75 px-3.5 text-[13px] font-semibold text-white/90 ring-1 ring-white/20 backdrop-blur-md hover:text-white"
              >
                <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
                Back to Season Heights
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(stage === "tower"
              ? [
                  { id: "floors", label: "See floors", img: "/city/thumbs/floors.webp", on: () => showFloor({ tower: "A", floor: 12 }) },
                  { id: "inside", label: "Inside a flat", img: "/city/thumbs/inside.webp", on: onGoInside },
                  { id: "city", label: "Explore the city", img: "/city/thumbs/city.webp", on: toCity },
                ]
              : [
                  { id: "walk", label: "Walk", img: "", icon: faPersonWalking, on: () => enter("walk") },
                  { id: "fly", label: "Fly", img: "", icon: faPlaneUp, on: () => enter("fly") },
                  { id: "tour", label: "City tour", img: "/city/thumbs/city.webp", on: () => ctlRef.current?.startCityTour() },
                ]
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={c.on}
                className={`group relative aspect-[4/3] overflow-hidden rounded-xl bg-night/70 text-left backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 sm:aspect-[16/10] ${c.id === "city" ? "ring-2 ring-brand-500" : "ring-1 ring-white/25 hover:ring-white/60"}`}
              >
                {c.img ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  </>
                ) : (
                  "icon" in c && c.icon && (
                    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center pb-6">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white transition-transform group-hover:scale-110">
                        <FontAwesomeIcon icon={c.icon} className="h-5 w-5" />
                      </span>
                    </span>
                  )
                )}
                <span className={`absolute inset-x-0 bottom-0 flex items-center gap-1.5 p-2 text-[13px] font-semibold leading-tight text-white sm:p-2.5 sm:text-[14px] ${c.id === "city" ? "bg-brand-600" : ""}`}>
                  {c.label}
                  <FontAwesomeIcon icon={faArrowRight} className={`h-3 w-3 transition-transform group-hover:translate-x-0.5 ${c.id === "city" ? "text-white" : "text-brand-400"}`} />
                </span>
                {/* Bharti hui line: shehar ka tour khud shuru hone wala hai */}
                {c.id === "city" && counting && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-white" style={{ animation: `city-next ${CITY_AFTER}s linear both` }} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {exploring && (
        <>
          <div className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full bg-night/75 p-1 ring-1 ring-white/20 backdrop-blur-md sm:left-6 sm:top-6">
            <button
              type="button"
              onClick={leave}
              className="flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13.5px] font-semibold text-night transition-colors hover:bg-white/90"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
              Back
            </button>
            {!floor &&
              (["walk", "fly"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => {
                    ctlRef.current?.setMode(m);
                    setMode(m);
                  }}
                  className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold transition-colors ${mode === m ? "bg-brand-500 text-white" : "text-white/85 hover:bg-white/15"}`}
                >
                  <FontAwesomeIcon icon={m === "walk" ? faPersonWalking : faPlaneUp} className="h-4 w-4" />
                  {m === "walk" ? "Walk" : "Fly"}
                </button>
              ))}
          </div>

          {!floor && (
            <canvas
              ref={mapRef}
              width={152}
              height={152}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-16 z-20 h-[96px] w-[96px] rounded-full shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] ring-2 ring-white/80 sm:right-6 sm:top-6 sm:h-[152px] sm:w-[152px]"
            />
          )}

          {!floor && (
            <>
              {/* Jao: ek click me kisi jagah */}
              <nav
                aria-label="Go to a place"
                className="absolute inset-x-0 top-[62px] z-20 flex justify-start gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:left-1/2 sm:right-auto sm:top-6 sm:-translate-x-1/2 sm:justify-center sm:px-0"
              >
                {PLACES.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => goPlace(pl)}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-white/95 pl-1.5 pr-3.5 text-[13px] font-semibold text-night shadow-[0_8px_24px_-10px_rgba(0,0,0,0.6)] transition-colors hover:bg-white"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white">
                      <FontAwesomeIcon icon={pl.icon} className="h-3.5 w-3.5" />
                    </span>
                    {pl.label}
                  </button>
                ))}
              </nav>

              <MovePad ctlRef={ctlRef} fly={fly} />

              {hint && (
                <div className="pointer-events-none absolute bottom-[200px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-night/80 px-4 py-3 text-white ring-1 ring-white/20 backdrop-blur-md sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2">
                  <FontAwesomeIcon icon={faHandPointer} className="h-7 w-7 animate-bounce text-brand-400" />
                  <p className="text-[14px] font-semibold leading-snug">
                    Tap the road to go there
                    <span className="block text-[13px] font-medium text-white/75">or hold the arrows</span>
                  </p>
                </div>
              )}
            </>
          )}

          {floor && project && <FloorPanel project={project} floor={floor} onFloor={showFloor} onClose={closeFloors} onGoInside={onGoInside} />}
        </>
      )}

      {card && <LandmarkCard card={card} onClose={() => setCard(null)} />}
    </div>
  );
}

/** Bare teer wale buttons: dabaye rakho to chalte raho. Fly me upar / neeche bhi. */
function MovePad({ ctlRef, fly }: { ctlRef: React.RefObject<CityControls | null>; fly: boolean }) {
  const hold = (set: (c: CityControls, on: boolean) => void) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      if (ctlRef.current) set(ctlRef.current, true);
    },
    onPointerUp: () => ctlRef.current && set(ctlRef.current, false),
    onPointerCancel: () => ctlRef.current && set(ctlRef.current, false),
    onLostPointerCapture: () => ctlRef.current && set(ctlRef.current, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const btn =
    "flex h-16 w-16 touch-none select-none flex-col items-center justify-center gap-1 rounded-2xl bg-white/92 text-night shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] transition-colors active:bg-brand-500 active:text-white sm:h-[72px] sm:w-[72px]";
  const lbl = "text-[11px] font-semibold leading-none";
  return (
    <>
      <div className="absolute bottom-6 left-1/2 z-20 grid -translate-x-1/2 grid-cols-3 gap-1.5 sm:bottom-8" role="group" aria-label="Move">
        <span />
        <button type="button" aria-label="Go forward" className={btn} {...hold((c, on) => c.move.setY(on ? 1 : 0))}>
          <FontAwesomeIcon icon={faArrowUp} className="h-5 w-5" />
          <span className={lbl}>Forward</span>
        </button>
        <span />
        <button type="button" aria-label="Turn left" className={btn} {...hold((c, on) => (c.turn = on ? -1 : 0))}>
          <FontAwesomeIcon icon={faArrowRotateLeft} className="h-5 w-5" />
          <span className={lbl}>Left</span>
        </button>
        <button type="button" aria-label="Go back" className={btn} {...hold((c, on) => c.move.setY(on ? -1 : 0))}>
          <FontAwesomeIcon icon={faArrowDown} className="h-5 w-5" />
          <span className={lbl}>Back</span>
        </button>
        <button type="button" aria-label="Turn right" className={btn} {...hold((c, on) => (c.turn = on ? 1 : 0))}>
          <FontAwesomeIcon icon={faArrowRotateRight} className="h-5 w-5" />
          <span className={lbl}>Right</span>
        </button>
      </div>
      {fly && (
        <div className="absolute bottom-6 right-3 z-20 flex flex-col gap-1.5 sm:bottom-8 sm:right-6" role="group" aria-label="Height">
          <button type="button" aria-label="Fly up" className={btn} {...hold((c, on) => (c.lift = on ? 1 : 0))}>
            <FontAwesomeIcon icon={faChevronUp} className="h-5 w-5" />
            <span className={lbl}>Up</span>
          </button>
          <button type="button" aria-label="Fly down" className={btn} {...hold((c, on) => (c.lift = on ? -1 : 0))}>
            <FontAwesomeIcon icon={faChevronDown} className="h-5 w-5" />
            <span className={lbl}>Down</span>
          </button>
        </div>
      )}
    </>
  );
}

/** Season Heights: tower chuno, manzil chuno, kitne flat khali, floor plan aur flat ke andar */
function FloorPanel({
  project,
  floor,
  onFloor,
  onClose,
  onGoInside,
}: {
  project: NonNullable<ReturnType<typeof getProject>>;
  floor: Floor;
  onFloor: (f: Floor) => void;
  onClose: () => void;
  onGoInside: () => void;
}) {
  const tower = project.towers.find((t) => t.id === floor.tower) ?? project.towers[0];
  const units = useMemo(() => floorUnits(project, tower, floor.floor), [project, tower, floor.floor]);
  const free = units.filter((u) => u.status === "available").length;
  const first = tower.firstResidentialFloor;
  const floors = useMemo(() => Array.from({ length: tower.floors - first + 1 }, (_, i) => tower.floors - i), [tower.floors, first]);
  const freeOn = (f: number) => floorUnits(project, tower, f).filter((u) => u.status === "available").length;
  const step = (d: number) => onFloor({ tower: tower.id, floor: Math.min(tower.floors, Math.max(first, floor.floor + d)) });
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
  }, [floor]);

  return (
    <div className="absolute inset-x-3 bottom-3 z-30 flex max-h-[62%] flex-col rounded-2xl bg-white text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-24 sm:max-h-none sm:w-[340px]">
      <div className="flex items-center gap-2 border-b border-night/10 p-3">
        <div className="flex rounded-full bg-night/[0.06] p-1">
          {project.towers.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === tower.id}
              onClick={() => onFloor({ tower: t.id, floor: Math.min(t.floors, floor.floor) })}
              className={`h-9 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors ${t.id === tower.id ? "bg-night text-white" : "text-night/70 hover:text-night"}`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close floors" className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-night/60 hover:bg-night/5 hover:text-night">
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>
      </div>

      {/* Chuni hui manzil */}
      <div className="flex items-center gap-3 p-3">
        <div className="flex flex-col gap-1">
          <button type="button" onClick={() => step(1)} aria-label="Floor up" className="flex h-10 w-10 items-center justify-center rounded-xl bg-night/[0.06] hover:bg-night/10">
            <FontAwesomeIcon icon={faChevronUp} className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => step(-1)} aria-label="Floor down" className="flex h-10 w-10 items-center justify-center rounded-xl bg-night/[0.06] hover:bg-night/10">
            <FontAwesomeIcon icon={faChevronDown} className="h-4 w-4" />
          </button>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-brand-700">{tower.name}</p>
          <p className="text-[22px] font-bold leading-tight">Floor {floor.floor}</p>
          <p className="mt-0.5 text-[13.5px] text-night/70">
            <strong className={free ? "text-emerald-700" : "text-night"}>{free}</strong> of {units.length} flats free
          </p>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {units.map((u) => (
              <span key={u.id} className={`h-2.5 flex-1 rounded-full ${u.status === "available" ? "bg-emerald-500" : u.status === "reserved" ? "bg-amber-400" : "bg-night/15"}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 px-3 pb-3">
        <Link
          href={`/projects/${project.slug}?view=floor&tower=${tower.id}&floor=${floor.floor}`}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-night text-[13.5px] font-semibold text-white hover:bg-night/90"
        >
          <FontAwesomeIcon icon={faLayerGroup} className="h-3.5 w-3.5" />
          Floor plan
        </Link>
        <button type="button" onClick={onGoInside} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 text-[13.5px] font-semibold text-white hover:bg-brand-600">
          <FontAwesomeIcon icon={faDoorOpen} className="h-3.5 w-3.5" />
          Go inside a flat
        </button>
      </div>

      {/* Saari manzilen, upar se neeche (jaise building) */}
      <div ref={listRef} className="min-h-0 flex-1 overflow-auto border-t border-night/10 p-2 max-sm:max-h-[132px]">
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-3">
          {floors.map((f) => {
            const n = freeOn(f);
            const cur = f === floor.floor;
            return (
              <button
                key={f}
                type="button"
                aria-current={cur}
                onClick={() => onFloor({ tower: tower.id, floor: f })}
                className={`flex h-11 flex-col items-center justify-center rounded-lg text-[13px] font-semibold leading-none transition-colors ${cur ? "bg-brand-500 text-white" : "bg-night/[0.04] hover:bg-night/10"}`}
              >
                {f}
                <span className={`mt-1 text-[10.5px] font-medium ${cur ? "text-white/85" : n ? "text-emerald-700" : "text-night/45"}`}>{n ? `${n} free` : "full"}</span>
              </button>
            );
          })}
        </div>
      </div>
      <Link href={`/projects/${project.slug}`} className="flex items-center justify-center gap-2 border-t border-night/10 py-2.5 text-[13px] font-semibold text-brand-700 hover:text-brand-800">
        Open Season Heights
        <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
      </Link>
    </div>
  );
}

/** Gate / Lahore board ka chhota card */
function LandmarkCard({ card, onClose }: { card: Card; onClose: () => void }) {
  const lm = card.lm;
  const meta = lm.kind === "society" ? getSocietyMeta(lm.id) : undefined;
  return (
    <div
      role="dialog"
      aria-label={lm.title}
      className="absolute bottom-24 left-1/2 z-30 w-[min(92vw,340px)] -translate-x-1/2 rounded-2xl bg-white p-4 text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] lg:bottom-auto lg:left-auto lg:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0"
    >
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full text-night/60 transition-colors hover:bg-night/5 hover:text-night">
        <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
      </button>
      <p className="text-[11.5px] font-semibold text-brand-700">{lm.kind === "list" ? "Lahore" : `Society, ${meta?.cityLabel ?? "Islamabad"}`}</p>
      <p className="mt-0.5 pr-8 text-[18px] font-semibold leading-snug">{lm.title}</p>
      {meta && (
        <dl className="mt-2.5 grid grid-cols-2 gap-2 text-[13px]">
          <div className="rounded-xl bg-night/[0.04] p-2.5">
            <dt className="text-night/55">Starts from</dt>
            <dd className="mt-0.5 font-semibold">{meta.startsFrom.value}</dd>
          </div>
          <div className="rounded-xl bg-night/[0.04] p-2.5">
            <dt className="text-night/55">NOC</dt>
            <dd className="mt-0.5 font-semibold leading-snug">{meta.nocLabel}</dd>
          </div>
        </dl>
      )}
      {lm.kind === "list" && lm.items && (
        <ul className="mt-2 max-h-[220px] divide-y divide-night/10 overflow-auto">
          {lm.items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} className="flex items-center justify-between gap-3 py-2.5 text-[14px] font-medium hover:text-brand-700">
                {it.title}
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-night/40" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {lm.kind === "society" && (
        <Link
          href={lm.href}
          className="mt-3.5 flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 text-[14px] font-semibold text-white transition-colors hover:bg-brand-600"
        >
          Open payment plans
          <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}