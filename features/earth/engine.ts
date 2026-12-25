// FILE PATH: features/earth/engine.ts   (NEW)
//
// Asli Islamabad (Google Photorealistic 3D Tiles) three.js me. Camera ek "nishane" (lat, lon) ko kisi
// rukh (heading), jhukaao (pitch) aur fasle (range) se dekhta hai. Isi se:
// - film jaisa safar (shot se shot, beech me upar uth kar, aahista shuru aahista khatam)
// - aazad urna / sarak par chalna (teer wale buttons, ghaseet kar dekhna, scroll se qareeb / door)
// - zameen par click: us jagah tak safar
// Tiles sirf utni detail se aati hain jitni screen ko chahiye (door kam, qareeb zyada), is liye aam laptop
// par bhi chalta hai.
import * as THREE from "three";
import { TilesRenderer } from "3d-tiles-renderer";
import { GoogleCloudAuthPlugin, GLTFExtensionsPlugin, TileCompressionPlugin, TilesFadePlugin } from "3d-tiles-renderer/plugins";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import type { Shot } from "./places";

const D2R = THREE.MathUtils.DEG2RAD;

export interface Cam {
  lat: number;
  lon: number;
  /** Nishane ki zameen ki unchai (ellipsoid se, meter) */
  h: number;
  heading: number;
  pitch: number;
  range: number;
}
export type EarthMode = "tour" | "travel" | "hold" | "fly" | "walk";

export interface Earth {
  mode: () => EarthMode;
  input: { move: number; strafe: number; turn: number; lift: number; run: boolean };
  tour: (shots: Shot[], idle: Shot) => void;
  flyTo: (s: Shot, after: "hold" | "fly" | "walk") => Promise<void>;
  setFree: (m: "fly" | "walk") => void;
  look: (dx: number, dy: number) => void;
  zoom: (factor: number) => void;
  pick: (x: number, y: number) => { lat: number; lon: number } | null;
  /** lat / lon screen par kahan (null = peeche ya bahar) */
  project: (lat: number, lon: number, h?: number) => { x: number; y: number; d: number } | null;
  where: () => Cam;
  attributions: () => string;
  dispose: () => void;
}

export async function createEarth(
  canvas: HTMLCanvasElement,
  apiKey: string,
  opts: { mobile: boolean; onCaption?: (c: string | null, sub?: string) => void; onReady?: () => void; onFail?: (e: unknown) => void },
): Promise<Earth> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.mobile, logarithmicDepthBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  // halka sunehra dhund (door ka shehar hawa me ghulta hai, film jaisa)
  const haze = new THREE.Color("#c9cdd2");
  scene.background = haze;
  scene.fog = new THREE.FogExp2(haze, 0.000032);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 3e7);

  const tiles = new TilesRenderer();
  tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: apiKey, autoRefreshToken: true }));
  const draco = new DRACOLoader().setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
  tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: draco }));
  tiles.registerPlugin(new TileCompressionPlugin());
  tiles.registerPlugin(new TilesFadePlugin());
  tiles.errorTarget = opts.mobile ? 24 : 14;
  tiles.setCamera(camera);
  scene.add(tiles.group);

  let failed = false;
  tiles.addEventListener("load-error", (e: { tile: unknown; error: Error }) => {
    // root (pehli file) hi na aaye = key ghalat / billing band / API on nahi
    if (!e.tile && !failed) {
      failed = true;
      opts.onFail?.(e.error);
    }
  });
  let ready = false;
  const markReady = () => {
    if (ready) return;
    ready = true;
    opts.onReady?.();
  };
  tiles.addEventListener("tiles-load-end", markReady);
  setTimeout(markReady, 6000);

  const E = tiles.ellipsoid;
  const vE = new THREE.Vector3(), vN = new THREE.Vector3(), vU = new THREE.Vector3(), vT = new THREE.Vector3(), vD = new THREE.Vector3();
  const groundGuess = (lat: number) => (lat < 32.5 ? 175 : 500);
  const cam: Cam = { lat: 33.71, lon: 73.06, h: 500, heading: 175, pitch: 32, range: 16000 };

  const apply = () => {
    const la = cam.lat * D2R, lo = cam.lon * D2R;
    E.getCartographicToPosition(la, lo, cam.h, vT);
    E.getEastNorthUpAxes(la, lo, vE, vN, vU);
    const hd = cam.heading * D2R, p = cam.pitch * D2R;
    vD.copy(vN).multiplyScalar(Math.cos(hd)).addScaledVector(vE, Math.sin(hd)); // jidhar dekhna hai
    camera.position.copy(vT).addScaledVector(vD, -cam.range * Math.cos(p)).addScaledVector(vU, cam.range * Math.sin(p));
    camera.up.copy(vU);
    camera.lookAt(vT);
    camera.updateMatrixWorld();
  };

  // ---- zameen ki asli unchai (tiles se ray), har aadha second ----
  const ray = new THREE.Raycaster();
  const groundAt = (lat: number, lon: number): number | null => {
    const la = lat * D2R, lo = lon * D2R;
    const from = E.getCartographicToPosition(la, lo, 6000, new THREE.Vector3());
    const up = E.getCartographicToNormal(la, lo, new THREE.Vector3());
    ray.set(from, up.negate());
    ray.far = 9000;
    const hit = ray.intersectObject(tiles.group, true)[0];
    if (!hit) return null;
    const c = E.getPositionToCartographic(hit.point, {}) as { height: number };
    return c.height;
  };

  // ---- safar ----
  let mode: EarthMode = "tour";
  let trip: { a: Cam; b: Cam; t: number; dur: number; hump: number; done: () => void } | null = null;
  let spin = 0;
  let holdLeft = 0;
  let queue: Shot[] = [];
  let idle: Shot | null = null;
  const toCam = (s: Shot): Cam => ({ lat: s.lat, lon: s.lon, h: groundAt(s.lat, s.lon) ?? groundGuess(s.lat), heading: s.heading, pitch: s.pitch, range: s.range });
  const dist = (a: Cam, b: Cam) => {
    const dy = (b.lat - a.lat) * 111320, dx = (b.lon - a.lon) * 111320 * Math.cos(a.lat * D2R);
    return Math.hypot(dx, dy);
  };
  const startTrip = (s: Shot, after: () => void) => {
    const b = toCam(s);
    const a = { ...cam };
    // heading chhote raaste se
    let dh = ((b.heading - a.heading + 540) % 360) - 180;
    b.heading = a.heading + dh;
    const d = dist(a, b);
    const hump = Math.log(Math.max(1, (d * 0.7) / Math.max(a.range, b.range)));
    trip = { a, b, t: 0, dur: Math.max(0.01, s.dur), hump, done: after };
    if (s.caption) opts.onCaption?.(s.caption, s.sub);
    dh = 0;
  };
  const nextShot = () => {
    const s = queue.shift();
    if (!s) {
      if (idle) {
        const i = idle;
        startTrip({ ...i, heading: cam.heading }, () => {
          spin = i.spin ?? 0;
          opts.onCaption?.(null);
        });
      }
      return;
    }
    startTrip(s, () => {
      spin = s.spin ?? 0;
      holdLeft = s.hold ?? 0;
    });
  };

  const input = { move: 0, strafe: 0, turn: 0, lift: 0, run: false };

  // ---- har frame ----
  let last = performance.now();
  let raf = 0;
  let groundT = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (document.hidden) return;

    if (trip) {
      trip.t += dt;
      const u = Math.min(1, trip.t / trip.dur);
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const { a, b } = trip;
      cam.lat = a.lat + (b.lat - a.lat) * e;
      cam.lon = a.lon + (b.lon - a.lon) * e;
      cam.h = a.h + (b.h - a.h) * e;
      cam.heading = a.heading + (b.heading - a.heading) * e;
      cam.pitch = a.pitch + (b.pitch - a.pitch) * e;
      cam.range = Math.exp(Math.log(a.range) + (Math.log(b.range) - Math.log(a.range)) * e + Math.sin(Math.PI * e) * trip.hump);
      if (u >= 1) {
        const done = trip.done;
        trip = null;
        done();
      }
    } else if (mode === "tour" || mode === "hold") {
      cam.heading += spin * dt;
      if (mode === "tour") {
        if (holdLeft > 0) holdLeft -= dt;
        else if (queue.length || (idle && spin === 0)) nextShot();
      }
    } else if (mode === "fly" || mode === "walk") {
      const walk = mode === "walk";
      cam.heading += input.turn * dt * (walk ? 70 : 55);
      const speed = walk ? (input.run ? 16 : 6) : Math.min(5000, Math.max(12, cam.range * 0.55)) * (input.run ? 2.5 : 1);
      const hd = cam.heading * D2R;
      const fwd = input.move * speed * dt, side = input.strafe * speed * dt;
      const north = fwd * Math.cos(hd) - side * Math.sin(hd), east = fwd * Math.sin(hd) + side * Math.cos(hd);
      cam.lat += north / 111320;
      cam.lon += east / (111320 * Math.cos(cam.lat * D2R));
      if (!walk && input.lift) cam.range = THREE.MathUtils.clamp(cam.range * (1 + input.lift * dt * 0.9), 30, 60000);
    }

    // zameen ki unchai pakki karo (tiles aane ke baad)
    groundT += dt;
    if (groundT > 0.5 && !trip) {
      groundT = 0;
      const g = groundAt(cam.lat, cam.lon);
      if (g !== null) cam.h += (g - cam.h) * 0.5;
    }

    apply();
    tiles.setResolutionFromRenderer(camera, renderer);
    tiles.update();
    renderer.render(scene, camera);
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  apply();
  raf = requestAnimationFrame(loop);

  const flyTo = (s: Shot, after: "hold" | "fly" | "walk") =>
    new Promise<void>((res) => {
      queue = [];
      idle = null;
      spin = 0;
      mode = "travel";
      startTrip(s, () => {
        mode = after;
        if (after === "hold") spin = s.spin ?? 0;
        res();
      });
    });

  const v2 = new THREE.Vector2();
  return {
    mode: () => mode,
    input,
    tour: (shots, idleShot) => {
      queue = [...shots];
      idle = idleShot;
      mode = "tour";
      spin = 0;
      holdLeft = 0;
      trip = null;
      nextShot();
    },
    flyTo,
    setFree: (m) => {
      trip = null;
      queue = [];
      idle = null;
      spin = 0;
      opts.onCaption?.(null);
      if (m === "walk") {
        // sarak par: aankh ki unchai, aage dekhna
        mode = "travel";
        startTrip({ lat: cam.lat, lon: cam.lon, heading: cam.heading, pitch: 4, range: 22, dur: 2.2 }, () => (mode = "walk"));
      } else {
        mode = "fly";
        if (cam.range < 120) cam.range = 300;
        if (cam.pitch < 15) cam.pitch = 30;
      }
    },
    look: (dx, dy) => {
      if (mode !== "fly" && mode !== "walk" && mode !== "hold") return;
      cam.heading += dx * 0.18;
      cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.12, mode === "walk" ? -10 : 3, 88);
    },
    zoom: (f) => {
      if (mode === "fly" || mode === "hold") cam.range = THREE.MathUtils.clamp(cam.range * f, 30, 60000);
    },
    pick: (x, y) => {
      const r = canvas.getBoundingClientRect();
      v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v2, camera);
      ray.far = 60000;
      const hit = ray.intersectObject(tiles.group, true)[0];
      if (!hit) return null;
      const c = E.getPositionToCartographic(hit.point, {}) as { lat: number; lon: number };
      return { lat: c.lat / D2R, lon: c.lon / D2R };
    },
    project: (lat, lon, h) => {
      const p = E.getCartographicToPosition(lat * D2R, lon * D2R, h ?? cam.h + 40, new THREE.Vector3());
      const d = p.distanceTo(camera.position);
      p.project(camera);
      if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) return null;
      return { x: (p.x * 0.5 + 0.5) * canvas.clientWidth, y: (-p.y * 0.5 + 0.5) * canvas.clientHeight, d };
    },
    where: () => ({ ...cam }),
    attributions: () =>
      tiles
        .getAttributions()
        .filter((a) => a.type === "string")
        .map((a) => String(a.value))
        .join(", "),
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      tiles.dispose();
      draco.dispose();
      renderer.dispose();
    },
  };
}