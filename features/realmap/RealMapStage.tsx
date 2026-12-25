// FILE PATH: features/realmap/RealMapStage.tsx   (REPLACE)
//
// Bina Google key ke asli Islamabad (free): satellite zameen, asli pahar (Margalla 3D), OpenStreetMap ki
// asli sarkein aur imaratein 3D me, sham ki roshni aur dhund. Film jaisa safar, phir khud ghoomo:
// - Fly: teer wale buttons / ghaseet / scroll, kahin bhi click to wahan
// - Car: gaari chalao (teer ya WASD), camera peeche se gaari ke sath
// - Kisi bhi imarat par click: us ki manzilen, "Auto" se neeche se upar ek ek manzil roshan
// - Societies: list se chuno, camera wahan, saari maloomat ka panel
// - Season Heights: hamara 3D model (manzilen, flat ke andar)
// Tiles na aayen (internet / device): onFail() aur hero hamara banaya shehar dikhata hai.
"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faArrowRotateLeft,
  faArrowRotateRight,
  faArrowUp,
  faBuilding,
  faCar,
  faChevronDown,
  faChevronLeft,
  faChevronUp,
  faLandmark,
  faLocationDot,
  faMosque,
  faMountainSun,
  faPause,
  faPlay,
  faPlaneUp,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { Map as MLMap, MapMouseEvent, MapGeoJSONFeature } from "maplibre-gl";
import { SOCIETY_REGISTRY, getSociety, type Society, type SocietyMeta } from "@/lib/constants/societies";
import { cityCapable } from "@/features/city/components/CityStage";
import { IDLE, INTRO, ISLAMABAD, LANDMARKS, type Shot } from "@/features/earth/places";
import { societyPinFree, type Pin } from "@/features/earth/geo";
import { SocietyInfo, SocietyList } from "@/features/earth/EarthStage";
import { realStyle } from "./style";

const LANDMARK_ICON: Record<string, typeof faMosque> = { faisal: faMosque, margalla: faMountainSun, blue: faBuilding, monument: faLandmark, centaurus: faBuilding };
const FLOOR_H = 3.2;

/** Shot (fasla / jhukaao) ko MapLibre ke camera (zoom / pitch) me */
const toCamera = (s: Shot) => ({
  center: [s.lon, s.lat] as [number, number],
  zoom: Math.min(18.5, 16.6 - Math.log2(s.range / 300)),
  pitch: Math.min(80, 90 - s.pitch),
  bearing: s.heading,
});

type Sel = { name: string; height: number; floors: number; floor: number; ring: [number, number][]; c: [number, number] };
type Mode = "fly" | "drive";

export default function RealMapStage({
  onFail,
  onExploreChange,
  onSeasonHeights,
}: {
  onFail: () => void;
  onExploreChange: (on: boolean) => void;
  onSeasonHeights: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);
  const [caption, setCaption] = useState<{ t: string; s?: string; k: number } | null>(null);
  const [exploring, setExploring] = useState(false);
  const [mode, setMode] = useState<Mode>("fly");
  const [list, setList] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [info, setInfo] = useState<{ meta: SocietyMeta; full: Society | null; pin: Pin } | null>(null);
  const [missing, setMissing] = useState<SocietyMeta | null>(null);
  const [sel, setSel] = useState<Sel | null>(null);
  const [auto, setAuto] = useState(false);
  const exploringRef = useRef(false);
  const tourRef = useRef(0); // har naye safar par barhta hai: purana safar ruk jata hai
  const spinRef = useRef(0);
  const modeRef = useRef<Mode>("fly");
  modeRef.current = mode;
  const pad = useRef({ move: 0, turn: 0, lift: 0 });
  const car = useRef({ lng: ISLAMABAD.lon, lat: ISLAMABAD.lat, heading: 0, speed: 0 });

  const setExplore = useCallback(
    (on: boolean) => {
      exploringRef.current = on;
      setExploring(on);
      onExploreChange(on);
    },
    [onExploreChange],
  );

  // ---- map banao ----
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (!cityCapable()) {
      onFail();
      return;
    }
    let dead = false;
    let raf = 0;
    let loadedTiles = false;
    const failTimer = setTimeout(() => !loadedTiles && !dead && onFail(), 12000);

    (async () => {
      try {
        // CSP build + worker apni hi site se (/maplibre/...): blob worker band ho (CSP / bundler) tab bhi chalta hai
        const mod = (await import("maplibre-gl/dist/maplibre-gl-csp.js")) as unknown as { default?: typeof import("maplibre-gl") } & typeof import("maplibre-gl");
        const ml = mod.default ?? mod;
        ml.setWorkerUrl("/maplibre/maplibre-gl-csp-worker.js");
        if (dead) return;
        const s0 = toCamera(INTRO[0]);
        const map = new ml.Map({
          container: box,
          style: realStyle(),
          ...s0,
          maxPitch: 85,
          attributionControl: { compact: true },
          interactive: true,
          dragRotate: true,
          pitchWithRotate: true,
          canvasContextAttributes: { antialias: true },
        });
        mapRef.current = map;
        setInteractive(map, false);
        map.on("data", (e) => {
          if (!loadedTiles && (e as { sourceId?: string; tile?: unknown }).sourceId === "omt" && (e as { tile?: unknown }).tile) {
            loadedTiles = true;
            clearTimeout(failTimer);
            setReady(true); // asli tiles aa gayin: ab dikhao (tab tak hero ki tasveer)
          }
        });
        map.on("error", () => {
          // ek do tile ka na aana chalta hai; shuru me kuch bhi na aaye to failTimer sambhal leta hai
        });
        map.once("load", () => {
          if (dead) return;
          addCar(map, ml);
          addSelectionLayers(map);
          runTour(INTRO);
        });
        map.on("click", (e) => onMapClick(e));

        // har frame: pad / gaari / halka chakkar
        let last = performance.now();
        const tick = () => {
          raf = requestAnimationFrame(tick);
          const now = performance.now();
          const dt = Math.min(0.1, (now - last) / 1000);
          last = now;
          if (!map.isStyleLoaded()) return;
          const p = pad.current;
          if (exploringRef.current && modeRef.current === "drive") {
            driveStep(map, dt);
          } else if (exploringRef.current && modeRef.current === "fly" && (p.move || p.turn || p.lift)) {
            if (p.turn) map.setBearing(map.getBearing() + p.turn * dt * 60);
            if (p.move) map.panBy([0, -p.move * dt * 420], { duration: 0 });
            if (p.lift) map.setZoom(map.getZoom() - p.lift * dt * 0.9);
          } else if (spinRef.current && !map.isMoving()) {
            map.setBearing(map.getBearing() + spinRef.current * dt);
          }
        };
        raf = requestAnimationFrame(tick);
      } catch {
        if (!dead) onFail();
      }
    })();

    return () => {
      dead = true;
      clearTimeout(failTimer);
      cancelAnimationFrame(raf);
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setInteractive = (map: MLMap, on: boolean) => {
    const h = [map.dragPan, map.dragRotate, map.scrollZoom, map.touchZoomRotate, map.doubleClickZoom, map.keyboard, map.touchPitch];
    for (const x of h) (on ? x.enable() : x.disable());
  };

  // ---- film jaisa safar ----
  const fly = (s: Shot, token: number) =>
    new Promise<boolean>((res) => {
      const map = mapRef.current;
      if (!map || token !== tourRef.current) return res(false);
      spinRef.current = 0;
      if (s.caption) setCaption({ t: s.caption, s: s.sub, k: Date.now() });
      map.flyTo({ ...toCamera(s), duration: Math.max(1, s.dur * 1000), essential: true, curve: 1.5 });
      map.once("moveend", () => res(token === tourRef.current));
    });
  const wait = (sec: number, token: number) => new Promise<boolean>((r) => setTimeout(() => r(token === tourRef.current), sec * 1000));
  const runTour = async (shots: Shot[]) => {
    const token = ++tourRef.current;
    for (const s of shots) {
      if (!(await fly(s, token))) return;
      if (s.spin) spinRef.current = s.spin;
      if (s.hold && !(await wait(s.hold, token))) return;
    }
    if (!(await fly({ ...IDLE, heading: mapRef.current?.getBearing() ?? 0 }, token))) return;
    setCaption(null);
    spinRef.current = IDLE.spin ?? 1.5;
  };

  // ---- gaari (three.js, MapLibre ke andar) ----
  const carLayer = useRef<{ show: (v: boolean) => void } | null>(null);
  const addCar = async (map: MLMap, ml: typeof import("maplibre-gl")) => {
    const THREE = await import("three");
    const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
    const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x6b6150, 1.6));
    const sun = new THREE.DirectionalLight(0xffe0bf, 2.2);
    sun.position.set(-60, 40, 80);
    scene.add(sun);
    const holder = new THREE.Group();
    holder.visible = false;
    scene.add(holder);
    try {
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const g = await loader.loadAsync("/city/props.glb");
      const src = g.scene.getObjectByName("car-sedan");
      if (src) {
        const m = src.clone(true);
        m.position.set(0, 0, 0);
        m.traverse((o) => {
          const mesh = o as import("three").Mesh;
          if (!mesh.isMesh) return;
          const mat = (mesh.material as import("three").MeshStandardMaterial).clone();
          if (mat.name.startsWith("carpaint")) {
            mat.color.set("#9e1b22");
            mat.roughness = 0.3;
            mat.metalness = 0.5;
          }
          mesh.material = mat;
        });
        holder.add(m);
      }
    } catch {
      // gaari na aaye to bhi camera chalta hai
    }
    let renderer: import("three").WebGLRenderer | null = null;
    map.addLayer({
      id: "car",
      type: "custom",
      renderingMode: "3d",
      onAdd: (_m, gl) => {
        renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
        renderer.autoClear = false;
      },
      render: (_gl, args) => {
        if (!renderer || !holder.visible) return;
        const c = car.current;
        const elev = map.queryTerrainElevation([c.lng, c.lat]) ?? 0;
        const mc = ml.MercatorCoordinate.fromLngLat([c.lng, c.lat], elev);
        const s = mc.meterInMercatorCoordinateUnits();
        const l = new THREE.Matrix4()
          .makeTranslation(mc.x, mc.y, mc.z)
          .scale(new THREE.Vector3(s, -s, s))
          .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))
          // gaari ka munh: Blender +Y = three -Z; MapLibre bearing shimal se ghari ki sui ki taraf
          .multiply(new THREE.Matrix4().makeRotationY(-c.heading * THREE.MathUtils.DEG2RAD));
        camera.projectionMatrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix as unknown as number[]).multiply(l);
        renderer.resetState();
        renderer.render(scene, camera);
        map.triggerRepaint();
      },
    });
    carLayer.current = { show: (v) => (holder.visible = v) };
  };

  const driveStep = (map: MLMap, dt: number) => {
    const c = car.current, p = pad.current;
    const target = p.move > 0 ? 22 : p.move < 0 ? -6 : 0;
    const acc = p.move === 0 ? 5 : p.move > 0 ? 6 : 9;
    c.speed += Math.sign(target - c.speed) * Math.min(Math.abs(target - c.speed), acc * dt);
    // chalti gaari hi mudti hai, raftaar ke hisab se
    c.heading += p.turn * dt * 55 * Math.min(1, Math.abs(c.speed) / 6) * Math.sign(c.speed || 1);
    const d = c.speed * dt, h = c.heading * (Math.PI / 180);
    c.lat += (d * Math.cos(h)) / 111320;
    c.lng += (d * Math.sin(h)) / (111320 * Math.cos(c.lat * (Math.PI / 180)));
    map.jumpTo({ center: [c.lng, c.lat], bearing: c.heading, pitch: 74, zoom: 18.7 });
  };

  // ---- imarat chuni: manzilen ----
  const addSelectionLayers = (map: MLMap) => {
    map.addSource("sel", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: "sel-floor",
      type: "fill-extrusion",
      source: "sel",
      paint: {
        "fill-extrusion-color": "#f07a1a",
        "fill-extrusion-base": ["get", "base"],
        "fill-extrusion-height": ["get", "top"],
        "fill-extrusion-opacity": 0.92,
      },
    });
  };
  const drawFloor = useCallback((s: Sel | null) => {
    const map = mapRef.current;
    const src = map?.getSource("sel") as import("maplibre-gl").GeoJSONSource | undefined;
    if (!src) return;
    if (!s) return src.setData({ type: "FeatureCollection", features: [] });
    // thora bara chhalla (imarat se bahar jhanke, z-fighting na ho)
    const ring = s.ring.map(([x, y]) => [s.c[0] + (x - s.c[0]) * 1.06, s.c[1] + (y - s.c[1]) * 1.06]);
    const base = (s.floor - 1) * FLOOR_H;
    src.setData({ type: "Feature", properties: { base, top: base + FLOOR_H * 0.92 }, geometry: { type: "Polygon", coordinates: [ring] } });
  }, []);
  useEffect(() => {
    drawFloor(sel);
  }, [sel, drawFloor]);

  // Auto: neeche se upar ek ek manzil, imarat ke gird aahista chakkar
  useEffect(() => {
    if (!auto || !sel) return;
    spinRef.current = 6;
    const t = setInterval(() => setSel((s) => (s ? { ...s, floor: s.floor >= s.floors ? 1 : s.floor + 1 } : s)), 1300);
    return () => {
      clearInterval(t);
      spinRef.current = 0;
    };
  }, [auto, sel?.name, sel?.floors]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickBuilding = (f: MapGeoJSONFeature) => {
    const g = f.geometry;
    const poly = g.type === "Polygon" ? g.coordinates : g.type === "MultiPolygon" ? g.coordinates[0] : null;
    if (!poly) return;
    const ring = poly[0] as [number, number][];
    const c: [number, number] = [ring.reduce((a, p) => a + p[0], 0) / ring.length, ring.reduce((a, p) => a + p[1], 0) / ring.length];
    const height = Number(f.properties?.render_height ?? 6);
    const floors = Math.max(1, Math.round(height / FLOOR_H));
    const name = String(f.properties?.name ?? "") || "Building";
    tourRef.current++;
    setCaption(null);
    setInfo(null);
    setList(false);
    if (!exploringRef.current) setExplore(true);
    setMode("fly");
    carLayer.current?.show(false);
    setSel({ name, height, floors, floor: 1, ring, c });
    setAuto(true);
    mapRef.current?.flyTo({ center: c, zoom: Math.min(18.3, 17.2 + Math.max(0, 3 - Math.log2(Math.max(8, height)) / 2)), pitch: 64, bearing: (mapRef.current?.getBearing() ?? 0) + 35, duration: 2200 });
  };

  const onMapClick = (e: MapMouseEvent) => {
    const map = mapRef.current;
    if (!map || modeRef.current === "drive") return;
    const f = map.queryRenderedFeatures(e.point, { layers: ["buildings"] })[0];
    if (f && map.getZoom() > 14.5) return pickBuilding(f);
    if (!exploringRef.current) return;
    tourRef.current++;
    map.flyTo({ center: e.lngLat, duration: 1800, essential: true });
  };

  // ---- society ----
  const goSociety = useCallback(
    async (meta: SocietyMeta) => {
      const map = mapRef.current;
      if (!map) return;
      setList(false);
      setInfo(null);
      setMissing(null);
      setSel(null);
      setAuto(false);
      if (!exploringRef.current) setExplore(true);
      setMode("fly");
      carLayer.current?.show(false);
      setBusy(meta.slug);
      const full = await getSociety(meta.slug);
      const pin = await societyPinFree(meta.slug, full?.location?.mapQuery ?? meta.name);
      setBusy(null);
      if (!pin) return setMissing(meta);
      const token = ++tourRef.current;
      const ok = await fly({ lat: pin.lat, lon: pin.lon, heading: map.getBearing() + 40, pitch: 32, range: 1500, dur: 6, caption: meta.name, sub: meta.cityLabel }, token);
      if (!ok) return;
      spinRef.current = 3;
      setInfo({ meta, full, pin });
    },
    [setExplore], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const goLandmark = async (id: string) => {
    const l = LANDMARKS.find((x) => x.id === id);
    if (!l) return;
    setInfo(null);
    setSel(null);
    setAuto(false);
    setList(false);
    setMode("fly");
    carLayer.current?.show(false);
    if (!exploringRef.current) setExplore(true);
    const token = ++tourRef.current;
    if (await fly(l, token)) spinRef.current = 4;
  };

  const enter = (m: Mode) => {
    const map = mapRef.current;
    if (!map) return;
    tourRef.current++;
    spinRef.current = 0;
    setCaption(null);
    setExplore(true);
    setMode(m);
    setSel(null);
    setAuto(false);
    setInfo(null);
    setInteractive(map, m === "fly");
    if (m === "drive") {
      // jahan dekh rahe hain wahin sarak par gaari
      const c = map.getCenter();
      car.current = { lng: c.lng, lat: c.lat, heading: map.getBearing(), speed: 0 };
      carLayer.current?.show(true);
      map.flyTo({ center: c, zoom: 18.7, pitch: 74, bearing: map.getBearing(), duration: 1800 });
    } else {
      carLayer.current?.show(false);
      if (map.getZoom() > 17.5) map.easeTo({ zoom: 16, pitch: 60, duration: 1200 });
    }
    boxRef.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const leave = () => {
    const map = mapRef.current;
    setExplore(false);
    setInfo(null);
    setList(false);
    setMissing(null);
    setSel(null);
    setAuto(false);
    carLayer.current?.show(false);
    if (map) setInteractive(map, false);
    runTour([]);
  };

  // keyboard (sirf explore me)
  useEffect(() => {
    if (!exploring) return;
    const set = (code: string, on: boolean) => {
      const p = pad.current, v = on ? 1 : 0;
      if (code === "KeyW" || code === "ArrowUp") p.move = v;
      else if (code === "KeyS" || code === "ArrowDown") p.move = -v;
      else if (code === "KeyA" || code === "ArrowLeft") p.turn = -v;
      else if (code === "KeyD" || code === "ArrowRight") p.turn = v;
      else if (code === "Space") p.lift = v;
      else if (code === "KeyC") p.lift = -v;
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

  const byCity = useMemo(() => {
    const m = new Map<string, SocietyMeta[]>();
    for (const s of SOCIETY_REGISTRY) m.set(s.cityLabel, [...(m.get(s.cityLabel) ?? []), s]);
    return [...m.entries()].sort((a) => (a[0] === "Islamabad" ? -1 : 1));
  }, []);
  const cinematic = ready && !exploring;

  return (
    <div className={`absolute inset-0 overflow-hidden ${ready ? "bg-[#c9c3b1]" : ""}`}>
      <div ref={boxRef} className={`absolute inset-0 transition-opacity duration-[1500ms] ${ready ? "opacity-100" : "opacity-0"}`} style={{ filter: "contrast(1.05) saturate(1.06)" }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(0,0,0,0.35)_100%)]" />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 bg-black transition-[height] duration-700 ${cinematic ? "h-[6%]" : "h-0"}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-black transition-[height] duration-700 ${cinematic ? "h-[6%]" : "h-0"}`} />

      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" aria-label="Loading Islamabad" />
        </div>
      )}

      {caption && (
        <div key={caption.k} className="pointer-events-none absolute bottom-[16%] right-6 z-20 text-right text-white motion-safe:animate-[hero-fade_1.2s_ease-out_both] lg:right-12">
          <p className="font-display text-[clamp(1.6rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.01em] [text-shadow:0_4px_30px_rgba(0,0,0,0.6)]">{caption.t}</p>
          {caption.s && <p className="mt-2 text-[14px] font-medium uppercase tracking-[0.2em] text-white/85 [text-shadow:0_2px_12px_rgba(0,0,0,0.7)]">{caption.s}</p>}
        </div>
      )}

      {ready && !exploring && (
        <div className="absolute bottom-[calc(6%+16px)] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-night/70 p-1 ring-1 ring-white/20 backdrop-blur-md lg:left-auto lg:right-8 lg:translate-x-0">
          <button type="button" onClick={() => enter("fly")} className="flex h-11 items-center gap-2 rounded-full bg-brand-500 px-4 text-[14px] font-semibold text-white hover:bg-brand-600">
            <FontAwesomeIcon icon={faPlaneUp} className="h-4 w-4" />
            <span className="max-sm:hidden">Explore Islamabad</span>
            <span className="sm:hidden">Explore</span>
          </button>
          <button type="button" onClick={() => enter("drive")} className="flex h-11 items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold text-white/90 hover:bg-white/15">
            <FontAwesomeIcon icon={faCar} className="h-4 w-4" />
            Drive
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
          <div className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full bg-night/75 p-1 ring-1 ring-white/20 backdrop-blur-md sm:left-6 sm:top-6">
            <button type="button" onClick={leave} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13.5px] font-semibold text-night hover:bg-white/90">
              <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
              Back
            </button>
            {(["fly", "drive"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => enter(m)}
                className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold ${mode === m ? "bg-brand-500 text-white" : "text-white/85 hover:bg-white/15"}`}
              >
                <FontAwesomeIcon icon={m === "drive" ? faCar : faPlaneUp} className="h-4 w-4" />
                {m === "drive" ? "Drive" : "Fly"}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={list}
              onClick={() => setList((v) => !v)}
              className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold ${list ? "bg-white text-night" : "text-white/85 hover:bg-white/15"}`}
            >
              <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4" />
              <span className="max-sm:hidden">Societies</span>
            </button>
          </div>

          {mode === "fly" && (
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
          )}

          {!list && !info && !sel && <HoldPad pad={pad} drive={mode === "drive"} />}

          {mode === "fly" && !list && !info && !sel && (
            <p className="pointer-events-none absolute bottom-[200px] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/70 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md sm:bottom-auto sm:top-[86px]">
              Tap any building to see its floors
            </p>
          )}

          {list && <SocietyList groups={byCity} busy={busy} onPick={goSociety} onClose={() => setList(false)} />}

          {info && (
            <SocietyInfo
              info={info}
              onClose={() => setInfo(null)}
              onWalk={() => enter("drive")}
              onNext={() => {
                const i = SOCIETY_REGISTRY.findIndex((s) => s.slug === info.meta.slug);
                goSociety(SOCIETY_REGISTRY[(i + 1) % SOCIETY_REGISTRY.length]);
              }}
            />
          )}

          {sel && <BuildingPanel sel={sel} auto={auto} onAuto={setAuto} onFloor={(f) => { setAuto(false); setSel({ ...sel, floor: f }); }} onClose={() => { setSel(null); setAuto(false); }} />}

          {busy && !list && <div className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-night/80 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-md">Finding the location...</div>}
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
    </div>
  );
}

/** Teer: fly me aage / peeche / mudo / upar neeche, car me gas / brake / steering */
function HoldPad({ pad, drive }: { pad: React.RefObject<{ move: number; turn: number; lift: number }>; drive: boolean }) {
  const hold = (k: "move" | "turn" | "lift", v: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pad.current[k] = v;
    },
    onPointerUp: () => (pad.current[k] = 0),
    onPointerCancel: () => (pad.current[k] = 0),
    onLostPointerCapture: () => (pad.current[k] = 0),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const btn = "flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl bg-white/90 text-night shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] active:bg-brand-500 active:text-white sm:h-16 sm:w-16";
  return (
    <>
      <div className="absolute bottom-6 left-1/2 z-20 grid -translate-x-1/2 grid-cols-3 gap-1.5 sm:bottom-8" role="group" aria-label={drive ? "Drive" : "Move"}>
        <span />
        <button type="button" aria-label={drive ? "Accelerate" : "Go forward"} className={btn} {...hold("move", 1)}>
          <FontAwesomeIcon icon={faArrowUp} className="h-6 w-6" />
        </button>
        <span />
        <button type="button" aria-label="Turn left" className={btn} {...hold("turn", -1)}>
          <FontAwesomeIcon icon={faArrowRotateLeft} className="h-6 w-6" />
        </button>
        <button type="button" aria-label={drive ? "Brake" : "Go back"} className={btn} {...hold("move", -1)}>
          <FontAwesomeIcon icon={faArrowDown} className="h-6 w-6" />
        </button>
        <button type="button" aria-label="Turn right" className={btn} {...hold("turn", 1)}>
          <FontAwesomeIcon icon={faArrowRotateRight} className="h-6 w-6" />
        </button>
      </div>
      {!drive && (
        <div className="absolute bottom-6 right-3 z-20 flex flex-col gap-1.5 sm:bottom-8 sm:right-6" role="group" aria-label="Height">
          <button type="button" aria-label="Fly up" className={btn} {...hold("lift", 1)}>
            <FontAwesomeIcon icon={faChevronUp} className="h-6 w-6" />
          </button>
          <button type="button" aria-label="Fly down" className={btn} {...hold("lift", -1)}>
            <FontAwesomeIcon icon={faChevronDown} className="h-6 w-6" />
          </button>
        </div>
      )}
    </>
  );
}

/** Chuni hui imarat: manzilen (neeche se upar), Auto chalao / roko */
function BuildingPanel({ sel, auto, onAuto, onFloor, onClose }: { sel: Sel; auto: boolean; onAuto: (v: boolean) => void; onFloor: (f: number) => void; onClose: () => void }) {
  const floors = Array.from({ length: sel.floors }, (_, i) => sel.floors - i);
  return (
    <div className="absolute inset-x-3 bottom-3 z-30 flex max-h-[55%] flex-col rounded-2xl bg-white text-night shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:top-24 sm:max-h-none sm:w-[320px]">
      <div className="flex items-start gap-2 border-b border-night/10 p-4">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-brand-700">{sel.floors} floors, about {Math.round(sel.height)} m</p>
          <p className="truncate text-[19px] font-bold leading-tight">{sel.name}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-night/60 hover:bg-night/5">
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-night/60">Now showing</p>
          <p className="text-[24px] font-bold leading-tight">{sel.floor === 1 ? "Ground floor" : `Floor ${sel.floor - 1}`}</p>
        </div>
        <button
          type="button"
          onClick={() => onAuto(!auto)}
          className={`flex h-11 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold ${auto ? "bg-night text-white" : "bg-brand-500 text-white hover:bg-brand-600"}`}
        >
          <FontAwesomeIcon icon={auto ? faPause : faPlay} className="h-3.5 w-3.5" />
          {auto ? "Pause" : "Auto"}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto border-t border-night/10 p-2">
        <div className="grid grid-cols-4 gap-1">
          {floors.map((f) => (
            <button
              key={f}
              type="button"
              aria-current={f === sel.floor}
              onClick={() => onFloor(f)}
              className={`h-10 rounded-lg text-[13px] font-semibold ${f === sel.floor ? "bg-brand-500 text-white" : "bg-night/[0.04] hover:bg-night/10"}`}
            >
              {f === 1 ? "G" : f - 1}
            </button>
          ))}
        </div>
      </div>
      <Link href="/contact" className="border-t border-night/10 py-3 text-center text-[13.5px] font-semibold text-brand-700 hover:text-brand-800">
        Ask us about property here
      </Link>
    </div>
  );
}