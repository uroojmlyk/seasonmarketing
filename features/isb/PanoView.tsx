// FILE PATH: features/isb/PanoView.tsx   (REPLACE)
// 360 kamra: kheencho to ghoomo, wheel / pinch se qareeb. Kamra badle to purana manzar naye me ghul jata hai.
// Chalna: naam dabao, ya "Walk forward" / W / upar wala teer. Camera us taraf mudta hai, qadam barhata hai, aur agle kamre me usi
// rukh par nikalta hai. Darwazon par sirf lafz likhe hain (icon nahi).
"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export interface PanoSpot {
  key: string;
  /** kamre ke beech se rukh: x daayen, y upar, z peeche */
  dir: [number, number, number];
  label: string;
  /** agla kamra (number) */
  to?: number;
  go: () => void;
}

interface Want {
  id: string;
  src: string;
  base: string;
  yaw: number;
}

export interface PanoApi {
  /** us naam ki taraf chalo; khali = jis taraf dekh rahe hain. false = udhar rasta nahi */
  walk: (key?: string) => boolean;
}

export default function PanoView({ id, src, base, yaw, spots, label, api, onTouch, cine = false, hold = false }: { /** kamra (din / raat badle to wahi rehta hai) */ id: string; src: string; base: string; yaw: number; spots: PanoSpot[]; label: string; api: RefObject<PanoApi | null>; onTouch: () => void; /** hero: khud chalta manzar, haath lagane par kuch nahi (page scroll hota rahe) */ cine?: boolean; /** ruka hua */ hold?: boolean }) {
  const film = useRef(cine);
  const held = useRef(hold);
  const cv = useRef<HTMLCanvasElement>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const live = useRef<PanoSpot[]>(spots);
  const show = useRef<((w: Want) => void) | null>(null);
  const touch = useRef(onTouch);
  const [state, setState] = useState<"wait" | "ready" | "error">("wait");

  useEffect(() => {
    live.current = spots;
    touch.current = onTouch;
    film.current = cine;
    held.current = hold;
  }, [spots, onTouch, cine, hold]);

  useEffect(() => {
    const canvas = cv.current!;
    let off = () => {}, dead = false;
    import("three").then((THREE) => {
      if (dead) return;
      const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      r.toneMapping = THREE.NoToneMapping;
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, 0.1, 40);
      const geo = new THREE.SphereGeometry(10, 72, 40, 0, Math.PI * 2, Math.PI * 0.15, Math.PI * 0.7);
      geo.scale(-1, 1, 1).rotateY(-Math.PI / 2);
      const ball = (o: number) => {
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }));
        m.renderOrder = o;
        m.visible = false;
        scene.add(m);
        return m;
      };
      const under = ball(0), over = ball(1);
      const loader = new THREE.TextureLoader(), cache = new Map<string, Promise<import("three").Texture>>();
      const load = (s: string, spare = "") => {
        let p = cache.get(s);
        if (!p) {
          // tasveer na mile to asal wali
          p = loader.loadAsync(s).catch(() => loader.loadAsync(spare || s)).then((t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.wrapS = THREE.RepeatWrapping;
            t.anisotropy = 4;
            return t;
          });
          cache.set(s, p);
          p.catch(() => cache.delete(s));
          if (cache.size > 6) {
            const k = [...cache.keys()].find((x) => x !== s && x !== now)!;
            cache.get(k)?.then((t) => t !== under.material.map && t !== over.material.map && t.dispose()).catch(() => {});
            cache.delete(k);
          }
        }
        return p;
      };
      let room = "", going: { to: number; k: number; go: () => void } | null = null, heading: number | null = null;
      let now = "", y = 0, p = -0.05, cy = 0, cp = -0.05, fov = 70, zoom = 1, cz = 1.12, raf = 0, dirty = true, w = 1, h = 1, idle = true;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const size = () => {
        w = canvas.clientWidth || 1;
        h = canvas.clientHeight || 1;
        r.setSize(w, h, false);
        cam.aspect = w / h;
        fov = cam.aspect < 0.8 ? 84 : cam.aspect < 1.3 ? 78 : 71;
        dirty = true;
      };
      const ro = new ResizeObserver(size);
      ro.observe(canvas);
      size();
      const v = new THREE.Vector3();
      let seen = true, last = 0, t0 = 0;
      const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
      io.observe(canvas);
      const loop = (now_ = 0) => {
        raf = requestAnimationFrame(loop);
        if (!seen) return;
        const dt = Math.min(0.1, (now_ - last) / 1000);
        last = now_;
        const movie = film.current && !calm && !held.current && over.visible;
        if (movie) {
          // jaise koi chal raha ho: aahista aage, halka qadam, narm mod
          t0 += dt;
          y += dt * 0.055;
          zoom = Math.max(0.74, 1.06 - t0 * 0.062);
          p = -0.05 + Math.sin(t0 * 5.2) * 0.0035;
          dirty = true;
        }
        if (!film.current && idle && !calm && over.visible) y += 0.00045;
        if (going) {
          // pehle mudo, phir qadam barhao
          going.k += 1 / (calm ? 8 : 46);
          y = going.to;
          p = -0.04;
          if (going.k > 0.35) zoom = 1 - 0.45 * Math.min(1, (going.k - 0.35) / 0.65);
          dirty = true;
          if (going.k >= 1) {
            const g = going;
            going = null;
            heading = g.to;
            g.go();
          }
        }
        const lim = Math.max(0.02, THREE.MathUtils.degToRad(62 - (fov * cz) / 2));
        p = Math.max(-lim, Math.min(lim, p));
        const a = y - cy, b = p - cp, c = zoom - cz, fade = over.material.opacity < 1 && over.visible;
        if (!dirty && !fade && Math.abs(a) + Math.abs(b) + Math.abs(c) < 0.0004) return;
        dirty = false;
        cy += a * (over.material.opacity < 1 || idle ? 0.05 : 0.14);
        cp += b * 0.14;
        cz += c * 0.1;
        if (fade) over.material.opacity = Math.min(1, over.material.opacity + 0.055);
        cam.fov = fov * cz;
        const side = film.current && w > 1000 ? 0.16 : 0;
        cam.setViewOffset(w, h, -side * w, film.current && w <= 1000 ? h * -0.2 : 0, w, h);
        cam.lookAt(Math.sin(cy) * Math.cos(cp), Math.sin(cp), -Math.cos(cy) * Math.cos(cp));
        cam.updateMatrixWorld();
        r.render(scene, cam);
        const used: [number, number, number][] = [];
        for (const s of live.current) {
          const el = els.current.get(s.key);
          if (!el) continue;
          v.set(...s.dir).project(cam);
          const lx = ((v.x + 1) / 2) * w, ly = Math.min(h * 0.56, ((1 - v.y) / 2) * h), hw = s.label.length * 4.4 + 18;
          // do naam ek doosre par na charhen
          const on = v.z < 1 && Math.abs(v.x) < 0.94 && Math.abs(v.y) < 0.9 && used.every((u) => Math.abs(u[0] - lx) > u[2] + hw || Math.abs(u[1] - ly) > 50);
          if (on) used.push([lx, ly, hw]);
          el.style.visibility = on ? "visible" : "hidden";
          if (on) el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) translate(-50%, -50%)`;
        }
      };
      show.current = ({ id: rid, src: s, base: spare, yaw: deg }) => {
        now = s;
        const same = rid === room;
        setState((x) => (x === "ready" ? x : "wait"));
        load(s, spare)
          .then((t) => {
            if (dead || now !== s) return;
            if (over.visible) {
              under.material.map = over.material.map;
              under.material.needsUpdate = true;
              under.visible = true;
            }
            over.material.map = t;
            over.material.opacity = under.visible ? 0 : 1;
            over.material.needsUpdate = true;
            over.visible = true;
            room = rid;
            if (!same) {
              const aim = THREE.MathUtils.degToRad(deg);
              if (heading == null) {
                y = cy = aim;
                p = cp = -0.05;
                cz = calm ? 1 : 1.14;
              } else {
                // chal kar aaye: usi rukh par niklo, phir kamre ki taraf narmi se mudo
                cy = heading;
                y = heading + Math.atan2(Math.sin(aim - heading), Math.cos(aim - heading));
                p = cp = -0.05;
                cz = calm ? 1 : 1.1;
              }
              zoom = 1;
              idle = true;
            }
            heading = null;
            t0 = 0;
            if (film.current) {
              y = cy = THREE.MathUtils.degToRad(deg) - 0.16;
              cz = zoom = 1.06;
            }
            dirty = true;
            setState("ready");
          })
          .catch(() => !dead && now === s && setState("error"));
      };
      loop();

      const walk = (key?: string) => {
        if (going || !over.visible) return false;
        let best: PanoSpot | null = null, gap = 1.25;
        for (const s of live.current) {
          const a = Math.atan2(s.dir[0], -s.dir[2]), d = key ? (s.key === key ? 0 : 9) : Math.abs(Math.atan2(Math.sin(a - cy), Math.cos(a - cy)));
          if (d < gap) {
            gap = d;
            best = s;
          }
        }
        if (!best) return false;
        const a = Math.atan2(best.dir[0], -best.dir[2]);
        idle = false;
        going = { to: cy + Math.atan2(Math.sin(a - cy), Math.cos(a - cy)), k: 0, go: best.go };
        return true;
      };
      api.current = { walk };
      const pts = new Map<number, { x: number; y: number }>();
      let pinch = 0;
      const down = (e: PointerEvent) => {
        canvas.setPointerCapture(e.pointerId);
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        pinch = 0;
        idle = false;
        touch.current();
      };
      const move = (e: PointerEvent) => {
        const q = pts.get(e.pointerId);
        if (!q) return;
        const dx = e.clientX - q.x, dy = e.clientY - q.y;
        q.x = e.clientX;
        q.y = e.clientY;
        if (pts.size === 2) {
          const [m, n] = [...pts.values()], d = Math.hypot(m.x - n.x, m.y - n.y);
          if (pinch) zoom = Math.max(0.6, Math.min(1.1, (zoom * pinch) / d));
          pinch = d;
          return;
        }
        const k = (THREE.MathUtils.degToRad(fov * cz) / canvas.getBoundingClientRect().height) * 1.15;
        y -= dx * k;
        p += dy * k;
      };
      const up = (e: PointerEvent) => {
        pts.delete(e.pointerId);
        pinch = 0;
      };
      const wheel = (e: WheelEvent) => {
        e.preventDefault();
        idle = false;
        zoom = Math.max(0.6, Math.min(1.1, zoom * Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0016)));
      };
      const key = (e: KeyboardEvent) => {
        if (film.current) return;
        if ((e.target as HTMLElement)?.closest?.("input,select")) return;
        if (e.code === "KeyW" || e.key === "ArrowUp") {
          e.preventDefault();
          touch.current();
          if (!e.repeat) walk();
          return;
        }
        const d = ({ ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], a: [-0.3, 0], d: [0.3, 0], ArrowDown: [Math.PI, 0], s: [Math.PI, 0] } as Record<string, [number, number]>)[e.key.length === 1 ? e.key.toLowerCase() : e.key];
        if (!d) return;
        e.preventDefault();
        idle = false;
        y += d[0];
        p += d[1];
      };
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
      canvas.addEventListener("wheel", wheel, { passive: false });
      window.addEventListener("keydown", key);
      show.current(want.current);
      off = () => {
        api.current = null;
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("keydown", key);
        cache.forEach((t) => t.then((x) => x.dispose()).catch(() => {}));
        geo.dispose();
        under.material.dispose();
        over.material.dispose();
        r.dispose();
      };
    });
    return () => {
      dead = true;
      off();
    };
  }, [api]);

  const want = useRef<Want>({ id, src, base, yaw });
  useEffect(() => {
    want.current = { id, src, base, yaw };
    show.current?.(want.current);
  }, [id, src, base, yaw]);

  return (
    <div className={`absolute inset-0 -z-20 select-none overflow-hidden ${cine ? "pointer-events-none" : "bg-[#15110d]"}`}>
      <canvas ref={cv} aria-label={`${label}. Drag to look around.`} role="img" className={`absolute inset-0 block h-full w-full cursor-grab transition-opacity duration-700 ${cine ? "" : "touch-none"} active:cursor-grabbing ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
      {state === "error" && <p className="absolute inset-0 grid place-items-center p-8 text-center text-[16px] text-white">This room did not load. Check your internet and try another floor.</p>}
      {state === "ready" &&
        !cine &&
        spots.map((s) => (
          <button
            key={id + s.key}
            type="button"
            onClick={() => {
              onTouch();
              if (!api.current?.walk(s.key)) s.go();
            }}
            ref={(el) => {
              if (el) els.current.set(s.key, el);
              else els.current.delete(s.key);
            }}
            style={{ visibility: "hidden" }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-ink/75 px-3.5 py-2 text-[13.5px] font-semibold text-white ring-1 ring-white/30 transition-colors duration-300 hover:bg-brand-500"
          >
            {s.label}
          </button>
        ))}
    </div>
  );
}