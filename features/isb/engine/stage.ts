// FILE PATH: features/isb/engine/stage.ts   (REPLACE)
// Shehar + camera + labels + mouse/ungli ek jagah. React sirf hukm deta hai (hero / tower / floor / city / place).
// Tezi: screen se bahar ya tab chhupa ho to band; device slow ho to pehle resolution thori kam, phir sirf hilne par draw.
import * as THREE from "three";
import { PLACES, SEASON, U, type Place } from "./map";
import { EYE, Rig, type Pose } from "./rig";
import { TOWERS, type TowerId } from "./tower-data";
import { createIsb } from "./world";

export type Mode = "hero" | "tower" | "city" | "look" | "walk";
export type Pad = "f" | "b" | "l" | "r";
const SX = SEASON[0] * U, SZ = -SEASON[1] * U;

export interface Stage {
  hero: (instant?: boolean) => void;
  tower: (t: TowerId, floor: number | null) => void;
  /** darwaze tak chal kar jao */
  enter: (done: () => void) => void;
  /** is manzil se bahar ka manzar */
  look: (t: TowerId, floor: number, side: "hills" | "city") => void;
  city: () => void;
  /** paidal chalo: Season Heights ke saamne se, ya kisi jagah ke paas se */
  walk: (p: Place | null) => void;
  /** screen ke button (dabaye rakho) */
  pad: (k: Pad, down: boolean) => void;
  /** naqshe par dabaya hua nuqta [x, y]: wahin paidal khare ho jao */
  walkAt: (at: [number, number]) => void;
  /** abhi kahan hain (naqshe ka teer) */
  where: () => { x: number; y: number; az: number };
  day: (on: boolean, instant?: boolean) => void;
  place: (p: Place, dur?: number) => void;
  /** pause = 360 kamra khula hai, peeche shehar draw na ho */
  pause: (v: boolean) => void;
  label: (id: string, el: HTMLElement | null) => void;
  dispose: () => void;
}

export async function createStage(canvas: HTMLCanvasElement, on: { pick: (t: TowerId, floor: number) => void; place: (id: string) => void; touch: () => void; door: () => void }): Promise<Stage> {
  const dpr = window.devicePixelRatio || 1, small = window.matchMedia("(max-width: 1023px)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lite = small || (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
  let ratio = Math.min(dpr, small ? 1.75 : 2);
  const minRatio = Math.min(dpr, 1.25);
  const world = await createIsb(canvas, { ratio, lite });
  const { camera, tower } = world;
  /** "reduce motion" wale device: khud kuch nahi hilta, sirf dabane par */
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const portrait = () => canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.85;

  const heroPose = (): Pose => (portrait() ? { t: [SX, 27, SZ], d: 205, az: -0.5, el: 0.12 } : { t: [SX, 27, SZ], d: 138, az: -0.52, el: 0.125 });
  const rig = new Rig({ ...heroPose(), d: heroPose().d * 1.35, el: 0.2 });
  let mode: Mode = "hero", paused = false, seen = true, gone = false, still = false, dirty = true;
  const sel: { t: TowerId; f: number | null } = { t: "A", f: null };
  let chosen: string | null = null;

  const setShift = () => {
    const p = portrait();
    rig.shiftTo = mode === "hero" ? (p ? [0, 0.24] : [0.235, -0.02]) : mode === "look" || mode === "walk" ? [0, 0] : p ? [0, -0.12] : [0.05, 0];
  };
  const resize = () => {
    world.resize();
    if (mode === "hero" && !rig.flying) rig.goal = heroPose();
    setShift();
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  setShift();
  rig.shift = [...rig.shiftTo];

  let dayNow = 0, dayTo = 0, armed = false;
  const held = new Set<string>();

  // ---------- labels ----------
  const els = new Map<string, HTMLElement>();
  const v = new THREE.Vector3();
  const anchors = PLACES.map((p) => ({ p, x: p.at[0] * U, z: -p.at[1] * U, y: p.h + (p.id === "daman-e-koh" ? world.ground(p.at[0] * U, -p.at[1] * U) : 0) }));
  anchors.push({ p: { id: "season-heights", kind: "landmark", name: "", address: "", at: SEASON, h: 62 }, x: SX, z: SZ, y: 62 });
  const labels = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, show = mode === "city" || mode === "look";
    const list: { a: (typeof anchors)[number]; d: number; sx: number; sy: number }[] = [];
    for (const a of anchors) {
      const el = els.get(a.p.id);
      if (!el) continue;
      const d = v.set(a.x, a.y, a.z).distanceTo(camera.position);
      v.project(camera);
      if (!show || v.z > 1 || Math.abs(v.x) > 0.98 || v.y > 0.86 || v.y < -0.9 || (mode === "look" && d > 900) || (a.p.kind === "sector" && a.p.id !== chosen && d > 560)) {
        el.style.visibility = "hidden";
        continue;
      }
      list.push({ a, d, sx: ((v.x + 1) / 2) * w, sy: ((1 - v.y) / 2) * h });
    }
    list.sort((a, b) => Number(b.a.p.id === chosen) - Number(a.a.p.id === chosen) || a.d - b.d);
    const used: [number, number, number, number][] = [];
    const fits = (x: number, y: number, hw: number, hh: number) => used.every((u) => Math.abs(u[0] - x) > u[2] + hw + 6 || Math.abs(u[1] - y) > u[3] + hh + 5);
    const narrow = w < 700, left = w >= 1024 ? 250 : 4;
    for (const { a, sx, sy } of list) {
      const el = els.get(a.p.id)!, me = a.p.id === chosen;
      const fw = Math.min(190, Math.max(a.p.name.length * 8, a.p.address.length * 6.1) + 24) / 2, nw = (a.p.name.length * 8 + 22) / 2;
      const room = (hw: number) => sx - hw > left && sx + hw < w - 4;
      const full = room(fw) && (me || (!narrow && fits(sx, sy - 40, fw, 27))), ok = full || (room(nw) && fits(sx, sy - 30, nw, 15));
      el.style.visibility = ok ? "visible" : "hidden";
      if (!ok) continue;
      used.push(full ? [sx, sy - 40, fw, 27] : [sx, sy - 30, nw, 15]);
      el.dataset.full = full ? "1" : "0";
      el.dataset.on = me ? "1" : "0";
      el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -100%)`;
    }
  };

  // ---------- har frame ----------
  let last = performance.now(), raf = 0, acc = 0, n = 0;
  const loop = (now: number) => {
    raf = 0;
    if (gone || paused || !seen || document.hidden) return;
    raf = requestAnimationFrame(loop);
    const raw = now - last, dt = Math.min(0.12, raw / 1000);
    last = now;
    if (calm) rig.spin = rig.sway = 0;
    const target = dayTo;
    if (dayNow !== target) {
      const st = (calm ? 1 : dt / 1.5) * Math.sign(target - dayNow);
      dayNow = Math.abs(target - dayNow) <= Math.abs(st) ? target : dayNow + st;
      world.setDay(dayNow * dayNow * (3 - 2 * dayNow));
      dirty = true;
    }
    if (mode === "walk") {
      const has = (...k: string[]) => k.some((x) => held.has(x));
      rig.walk = { f: Number(has("KeyW", "ArrowUp", "f")) - Number(has("KeyS", "ArrowDown", "b")), s: Number(has("KeyD")) - Number(has("KeyA")), turn: Number(has("ArrowRight", "r")) - Number(has("ArrowLeft", "l")), fast: has("ShiftLeft", "ShiftRight") };
      const [x, , z] = rig.cur.t;
      if (!rig.flying && armed && Math.abs(x - SX) < 8 && z - SZ > 0 && z - SZ < 14.8) {
        armed = false;
        held.clear();
        on.door();
      }
    }
    const moved = rig.update(still ? Math.min(0.25, raw / 1000) : dt, camera, canvas.clientWidth || 1, canvas.clientHeight || 1, world.ground, world.blocked);
    if ((still || calm) && !moved && !dirty) return;
    dirty = false;
    world.frame(calm ? 0 : dt);
    labels();
    // device kitna tez hai?
    if (raw < 400) {
      acc += raw;
      if (++n >= 45) {
        const avg = acc / n;
        acc = n = 0;
        if (avg > 27 && ratio > minRatio) {
          ratio = Math.max(minRatio, ratio * 0.84);
          world.setRatio(ratio);
        } else if (avg > 70) still = true;
      }
    }
  };
  const wake = () => {
    if (raf || gone) return;
    last = performance.now();
    dirty = true;
    raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", wake);

  // ---------- mouse / ungli / keyboard ----------
  const pts = new Map<number, { x: number; y: number }>();
  let pinch = 0, travel = 0;
  const ray = new THREE.Raycaster();
  const down = (e: PointerEvent) => {
    if (mode === "hero") return;
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travel = 0;
    pinch = 0;
  };
  const lim = () => (mode === "tower" ? [26, 260] : [70, 1700]) as [number, number];
  const move = (e: PointerEvent) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    travel += Math.abs(dx) + Math.abs(dy);
    if (travel > 4) {
      rig.spin = 0;
      on.touch();
    }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) rig.zoom(pinch / d, ...lim());
      pinch = d;
    } else if (mode === "city" && (e.shiftKey || e.buttons === 2 || e.pointerType === "touch")) rig.pan(dx, dy);
    else rig.drag(dx, dy);
  };
  const up = (e: PointerEvent) => {
    if (!pts.delete(e.pointerId)) return;
    pinch = 0;
    if (travel > 6 || (mode !== "tower" && mode !== "walk")) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    if (mode === "walk") {
      // zameen par dabao: wahan tak khud chalo
      const o = ray.ray.origin, q = ray.ray.direction;
      if (q.y < -0.012 && rig.walk) {
        const k = Math.min(70, -(o.y - world.ground(o.x, o.z)) / q.y);
        rig.goto = [o.x + q.x * k, o.z + q.z * k];
        wake();
      }
      return;
    }
    const hit = tower.pick(ray);
    if (hit) on.pick(hit.tower, hit.floor);
  };
  const wheel = (e: WheelEvent) => {
    if (mode === "hero") return;
    e.preventDefault();
    on.touch();
    rig.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022), ...lim());
  };
  const key = (e: KeyboardEvent) => {
    if (mode === "hero" || paused || (e.target as HTMLElement)?.closest?.("input,select,textarea")) return;
    if (mode === "walk") {
      if (/^(Key[WASD]|Arrow|Shift)/.test(e.code)) {
        held.add(e.code);
        if (!e.code.startsWith("Shift")) e.preventDefault();
        wake();
      }
      return;
    }
    if ((e.target as HTMLElement)?.closest?.("[data-list]")) return;
    const k = ({ ArrowLeft: [-34, 0], ArrowRight: [34, 0], ArrowUp: [0, 24], ArrowDown: [0, -24] } as Record<string, [number, number]>)[e.key];
    if (!k) return;
    e.preventDefault();
    on.touch();
    rig.drag(-k[0], k[1]);
  };
  const keyUp = (e: KeyboardEvent) => held.delete(e.code);
  const drop = () => held.clear();
  const menu = (e: Event) => mode !== "hero" && e.preventDefault();
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("contextmenu", menu);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", keyUp);
  window.addEventListener("blur", drop);

  const go = (m: Mode) => {
    mode = m;
    canvas.style.touchAction = m === "hero" ? "pan-y" : "none";
    canvas.style.cursor = m === "hero" ? "" : "grab";
    rig.sway = 0;
    rig.spin = 0;
    rig.walk = null;
    rig.goto = null;
    held.clear();
    if (m !== "city") {
      world.beam(null);
      chosen = null;
    }
    setShift();
    wake();
  };

  // pehla frame chhupa kar tayyar (shader compile), phir dikhao
  rig.update(0.016, camera, canvas.clientWidth || 1, canvas.clientHeight || 1, world.ground);
  await world.renderer.compileAsync(world.scene, camera).catch(() => {});
  world.frame(0.016);
  go("hero");
  rig.sway = 0.13;
  rig.fly(heroPose(), 4.5);

  return {
    hero: (instant) => {
      tower.select(null);
      go("hero");
      rig.sway = 0.13;
      rig.fly(heroPose(), instant ? 0 : 2.6);
    },
    tower: (t, floor) => {
      const far = mode === "city" || Math.hypot(rig.cur.t[0] - SX, rig.cur.t[2] - SZ) > 200;
      const was = mode;
      go("tower");
      sel.t = t;
      sel.f = floor;
      if (floor == null) {
        tower.select(null);
        rig.fly({ t: [SX, 25, SZ], d: portrait() ? 175 : 128, az: -0.34, el: 0.12 }, far ? 4 : 2);
        rig.spin = 0.035;
        return;
      }
      tower.select({ tower: t, floor });
      const pod = floor < 2, d = pod ? 74 : portrait() ? 92 : 64;
      rig.fly({ t: [pod ? SX : tower.towerX(t), tower.floorY(floor) + (pod ? 4 : 1), SZ], d, az: pod ? -0.2 : t === "A" ? -0.42 : 0.42, el: pod ? 0.14 : floor > TOWERS[t].floors ? 0.42 : 0.1 }, far ? 4 : was === "look" ? 2 : 1.3);
    },
    enter: (done) => {
      go("tower");
      tower.select(null);
      rig.shiftTo = [0, 0];
      rig.fly({ t: [SX, 2.6, SZ + 13], d: 7, az: 0, el: 0.03 }, still ? 1.2 : 2.6, done);
    },
    look: (t, floor, side) => {
      go("look");
      tower.select(null);
      const roof = floor > TOWERS[t].floors, y = tower.floorY(floor) + (roof ? 3.4 : 1.35), s = side === "hills" ? -1 : 1;
      rig.fly({ t: [tower.towerX(t), Math.max(y, 3), SZ - 1 + s * 9.4], d: 0, az: side === "hills" ? -0.45 : Math.PI, el: 0.05 + Math.min(0.1, y * 0.0018) }, rig.cur.d < 1 ? 1.4 : 2.2);
    },
    city: () => {
      go("city");
      tower.select(null);
      world.beam(null);
      chosen = null;
      rig.fly({ t: [-330, 0, 120], d: portrait() ? 1150 : 860, az: 0.3, el: 0.5 }, 4);
      rig.spin = 0.02;
    },
    place: (p, dur) => {
      go("city");
      tower.select(null);
      chosen = p.id;
      world.beam(p.kind === "landmark" || p.kind === "sector" ? null : p.at);
      const x = p.at[0] * U, z = -p.at[1] * U, far = (p.far ?? 215) * (portrait() ? 1.35 : 1), L = Math.hypot(rig.cur.t[0] - x, rig.cur.t[2] - z);
      rig.fly({ t: [x, p.id === "daman-e-koh" ? world.ground(x, z) + 6 : p.h * 0.45, z], d: far, az: 0.36, el: p.kind === "landmark" ? 0.24 : 0.42 }, dur ?? Math.min(4.6, 2 + L / 420));
      rig.spin = 0.045;
    },
    walk: (p) => {
      go("walk");
      tower.select(null);
      world.beam(null);
      let x = SX - 11, z = SZ + 31.5, az = -0.42;
      if (p) {
        // jagah ke saamne sab se qareeb khali zameen
        const cx = p.at[0] * U, cz = -p.at[1] * U, r0 = p.id === "faisal-mosque" ? 80 : p.kind === "landmark" ? 62 : p.kind === "sector" ? 6 : 92;
        x = cx;
        z = cz + r0;
        for (let i = 0; i < 160 && world.blocked(x, z); i++) {
          const a = i * 2.4, r = 2 + i * 0.35;
          x = cx + Math.cos(a) * r;
          z = cz + r0 + Math.sin(a) * r;
        }
        az = Math.atan2(x - cx, z - cz);
        if (p.kind === "sector") az = 0;
        else if (p.kind !== "landmark") {
          // society: gate ke bahar, seedha gate ki taraf munh (world.ts wala hi zaviya)
          az = ((PLACES.indexOf(p) * 37) % 24) / 50 - 0.24;
          x = cx + Math.sin(az) * 94;
          z = cz + Math.cos(az) * 94;
        }
      }
      armed = false;
      rig.walk = { f: 0, s: 0, turn: 0, fast: false };
      const far = Math.hypot(rig.cur.t[0] - x, rig.cur.t[2] - z);
      rig.fly({ t: [x, world.ground(x, z) + EYE, z], d: 0, az, el: -0.06 }, calm ? 0 : Math.min(4, 1.8 + far / 400), () => (armed = true));
    },
    walkAt: ([px, py]) => {
      go("walk");
      tower.select(null);
      const x0 = px * U, z0 = -py * U;
      let x = x0, z = z0;
      for (let i = 0; i < 260 && world.blocked(x, z); i++) {
        const a = i * 2.4, r = 2 + i * 0.4;
        x = x0 + Math.cos(a) * r;
        z = z0 + Math.sin(a) * r;
      }
      armed = false;
      rig.walk = { f: 0, s: 0, turn: 0, fast: false };
      const far = Math.hypot(rig.cur.t[0] - x, rig.cur.t[2] - z);
      rig.fly({ t: [x, world.ground(x, z) + EYE, z], d: 0, az: 0, el: -0.06 }, calm ? 0 : Math.min(3.6, 1.4 + far / 500), () => (armed = true));
    },
    where: () => ({ x: rig.cur.t[0] / U, y: -rig.cur.t[2] / U, az: rig.cur.az }),
    pad: (k, down) => {
      if (down) held.add(k);
      else held.delete(k);
      wake();
    },
    day: (v, instant) => {
      dayTo = v ? 1 : 0;
      if (instant) {
        dayNow = dayTo;
        world.setDay(dayTo);
      }
      dirty = true;
      wake();
    },
    pause: (p) => {
      paused = p;
      if (!p) wake();
    },
    label: (id, el) => {
      if (el) els.set(id, el);
      else els.delete(id);
      dirty = true;
    },
    dispose: () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", drop);
      world.dispose();
    },
  };
}