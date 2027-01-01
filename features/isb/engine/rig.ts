// FILE PATH: features/isb/engine/rig.ts   (REPLACE)
// Camera: ek nuqte (t) ke gird ghoomta hai. d = doori (0 = wahin khare ho kar dekhna), az = daayen-baayen, el = oonchai.
// fly() drone ki tarah: uthta hai, jata hai, narmi se rukta hai.
import * as THREE from "three";

export interface Pose {
  t: [number, number, number];
  d: number;
  az: number;
  el: number;
}

/** aankh ki oonchai (1 unit = taqreeban 1.6 m) */
export const EYE = 1.1;

const ease = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);

export class Rig {
  cur: Pose;
  goal: Pose;
  /** screen par manzar kitna sarka hua (0.2 = 20% daayen / neeche) */
  shift: [number, number] = [0, 0];
  shiftTo: [number, number] = [0, 0];
  /** aahista ghoomna (radian / second) */
  spin = 0;
  /** hero: daayen-baayen jhoolna */
  sway = 0;
  private from: Pose | null = null;
  private k = 0;
  private dur = 1;
  private lift = 0;
  private clock = 0;
  private heading: [number, number] = [1, 0];
  private done: (() => void) | null = null;

  /** paidal: aage (+1) / peeche, daayen (+1) / baayen, mudna, tez */
  walk: { f: number; s: number; turn: number; fast: boolean } | null = null;
  /** zameen par dabaya hua nuqta: khud wahan tak chalo */
  goto: [number, number] | null = null;
  private step = 0;
  private speed = 0;

  constructor(p: Pose) {
    this.cur = structuredClone(p);
    this.goal = structuredClone(p);
  }
  get flying() {
    return !!this.from;
  }
  fly(p: Pose, dur: number, done?: () => void) {
    const a = structuredClone(this.cur);
    // chhota rasta ghoomne ka
    a.az = p.az + Math.atan2(Math.sin(a.az - p.az), Math.cos(a.az - p.az));
    this.goal = structuredClone(p);
    this.done = done ?? null;
    if (dur <= 0) {
      this.cur = structuredClone(p);
      this.from = null;
      this.done?.();
      return;
    }
    this.from = a;
    this.k = 0;
    this.dur = dur;
    this.lift = Math.hypot(a.t[0] - p.t[0], a.t[2] - p.t[2]) * 0.42;
  }
  drag(dx: number, dy: number) {
    this.stop();
    const look = this.goal.d < 1;
    if (look && !this.walk) this.goal.d = 0;
    this.goal.az -= dx * (look ? -0.0028 : 0.0052) * (look ? -1 : 1);
    this.goal.el = look ? Math.max(-0.5, Math.min(0.75, this.goal.el + dy * 0.0024)) : Math.max(0.05, Math.min(1.35, this.goal.el + dy * 0.004));
  }
  zoom(f: number, min: number, max: number) {
    if (this.goal.d < 1) return;
    this.stop();
    this.goal.d = Math.max(min, Math.min(max, this.goal.d * f));
  }
  /** zameen par sarakna (city) */
  pan(dx: number, dy: number) {
    this.stop();
    const s = this.goal.d * 0.0013, c = Math.cos(this.goal.az), q = Math.sin(this.goal.az);
    this.goal.t[0] = Math.max(-2300, Math.min(1250, this.goal.t[0] + (-dx * c - dy * q) * s));
    this.goal.t[2] = Math.max(-520, Math.min(2150, this.goal.t[2] + (dx * q - dy * c) * s));
    this.goal.t[1] *= 0.96;
  }
  stop() {
    if (this.from) this.goal = structuredClone(this.cur);
    this.from = null;
    this.done = null;
  }
  /** true = kuch hila hai */
  update(dt: number, cam: THREE.PerspectiveCamera, w: number, h: number, ground: (x: number, z: number) => number, blocked?: (x: number, z: number) => boolean) {
    const c = this.cur, g = this.goal;
    let moved = false;
    this.clock += dt;
    if (this.from) {
      this.k = Math.min(1, this.k + dt / this.dur);
      const a = this.from, e = ease(this.k), m = (x: number, y: number) => x + (y - x) * e;
      c.t = [m(a.t[0], g.t[0]), m(a.t[1], g.t[1]), m(a.t[2], g.t[2])];
      c.d = m(a.d, g.d) + Math.sin(Math.PI * e) * this.lift;
      c.az = m(a.az, g.az);
      c.el = m(a.el, g.el);
      moved = true;
      if (this.k >= 1) {
        this.from = null;
        const f = this.done;
        this.done = null;
        f?.();
      }
    } else {
      const W = this.walk;
      if (W) {
        g.az -= W.turn * dt * 1.5;
        const on = W.f || W.s ? 1 : 0;
        this.speed += (on * (W.fast ? 11 : 4.6) - this.speed) * (1 - Math.exp(-dt * 7));
        if (on) this.heading = [W.f, W.s];
        if (on || W.turn) this.goto = null;
        if (this.goto) {
          const gx = this.goto[0] - g.t[0], gz = this.goto[1] - g.t[2], far = Math.hypot(gx, gz);
          this.speed = Math.min(W.fast ? 11 : 7.5, far * 2.2, this.speed + dt * 14);
          const l = this.speed * dt, nx = g.t[0] + (gx / far) * l, nz = g.t[2] + (gz / far) * l;
          const a = !blocked?.(nx, g.t[2]), b = !blocked?.(g.t[0], nz);
          if (a) g.t[0] = nx;
          if (b) g.t[2] = nz;
          this.step += l;
          moved = true;
          if (far < 0.7 || (!a && !b)) this.goto = null;
        } else if (this.speed > 0.03) {
          const n = Math.hypot(...this.heading) || 1, a = this.heading[0] / n, b = this.heading[1] / n, l = this.speed * dt;
          const dx = (-Math.sin(g.az) * a + Math.cos(g.az) * b) * l, dz = (-Math.cos(g.az) * a - Math.sin(g.az) * b) * l;
          // deewar aaye to sath sath phisal jao
          if (!blocked?.(g.t[0] + dx, g.t[2])) g.t[0] += dx;
          if (!blocked?.(g.t[0], g.t[2] + dz)) g.t[2] += dz;
          this.step += l;
          moved = true;
        }
        g.t[1] = ground(g.t[0], g.t[2]) + EYE + Math.abs(Math.sin(this.step * 1.9)) * 0.035 * Math.min(1, this.speed / 4);
      }
      g.az += this.spin * dt;
      const q = 1 - Math.exp(-dt * 7);
      const f = (x: number, y: number) => {
        if (Math.abs(y - x) > 0.0004) moved = true;
        return x + (y - x) * q;
      };
      if (W) c.t = [...g.t];
      else c.t = [f(c.t[0], g.t[0]), f(c.t[1], g.t[1]), f(c.t[2], g.t[2])];
      c.d = f(c.d, g.d);
      c.az = f(c.az, g.az);
      c.el = f(c.el, g.el);
    }
    const sq = 1 - Math.exp(-dt * 2.6);
    for (const i of [0, 1] as const) {
      const n = this.shift[i] + (this.shiftTo[i] - this.shift[i]) * sq;
      if (Math.abs(n - this.shift[i]) > 0.0002) moved = true;
      this.shift[i] = n;
    }
    const az = c.az + this.sway * Math.sin(this.clock * 0.09), el = c.el;
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    cam.position.set(c.t[0], c.t[1], c.t[2]).addScaledVector(dir, c.d);
    if (c.d > 1) cam.position.y = Math.max(cam.position.y, ground(cam.position.x, cam.position.z) + 5, 2.2);
    const at = c.d > 1 ? new THREE.Vector3(...c.t) : cam.position.clone().sub(dir);
    cam.lookAt(at);
    const wide = this.walk && c.d < 30 ? 1 - c.d / 30 : 0;
    cam.fov = (w / h < 0.8 ? 58 : w / h < 1.2 ? 50 : 40) + wide * (w / h < 0.8 ? 14 : 20);
    cam.near = c.d > 400 ? 6 : this.walk ? 0.18 : 0.8;
    cam.setViewOffset(w, h, -this.shift[0] * w, -this.shift[1] * h, w, h);
    cam.updateMatrixWorld();
    return moved;
  }
}