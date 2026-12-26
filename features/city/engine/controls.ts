// FILE PATH: features/city/engine/controls.ts   (REPLACE)
//
// Camera chalane ke teen tareeqe:
// - "tour": film jaisa aagaz (pahar ki taraf se neeche, boulevard ke sath, Season Heights tak), phir
//   shehar ke upar aahista chakkar. Koi button dabaye baghair chalta rehta hai.
// - "walk": zameen par paidal (aankh 1.7 m). WASD / teer, Shift = tez, mouse = dekhna. Gharon, plazas
//   aur gates se takrata hai (andar se guzar nahi sakta).
// - "fly": aazad urna (Space upar, C / Ctrl neeche). F se walk / fly badalta hai.
// Mobile: joystick (move) aur ungli ghasit kar dekhna, dono yahan ke input se.
import * as THREE from "three";
import type { CityLayout, Rect } from "./types";

export type Mode = "showcase" | "tour" | "walk" | "fly" | "travel" | "hold";

const EYE = 1.7;
const WALK = 5.2;
const SPRINT = 13;
const FLY = 38;
const FLY_FAST = 110;

interface Key {
  p: THREE.Vector3;
  t: THREE.Vector3;
}
const k = (px: number, py: number, pz: number, tx: number, ty: number, tz: number): Key => ({
  p: new THREE.Vector3(px, py, pz),
  t: new THREE.Vector3(tx, ty, tz),
});

/** Aagaz ka raasta: junoob ki bulandi se, Margalla saamne, phir neeche boulevard aur Season Heights */
const INTRO: Key[] = [
  k(110, 250, 760, 40, 20, -300),
  k(30, 170, 560, 40, 20, 0),
  k(-200, 70, 360, 40, 30, 150),
  k(-150, 22, 236, 60, 40, 150),
  k(-20, 16, 222, 60, 45, 150),
  k(120, 40, 250, 60, 45, 150),
];
const INTRO_TIME = 16;

/**
 * City tour (chakkar me chalta rehta hai): har jagah aahista rukta hai, sath naam.
 * Pehli jagah poore shehar ka oonchai se nazara hai, taake "Explore the city" dabate hi shehar dikhe.
 * Season Heights aakhir me hai: user abhi wahin se aa raha hota hai.
 */
const CITY: (Key & { caption?: string; sub?: string })[] = [
  { ...k(-260, 120, 420, 0, 10, 120), caption: "Islamabad", sub: "Under the Margalla Hills" },
  { ...k(-10, 42, -8, -60, 8, -62), caption: "Markaz", sub: "Shops, offices and food" },
  { ...k(235, 36, -8, 180, 15, -62), caption: "Jamia Masjid" },
  { ...k(-120, 32, 140, -180, 3, 87), caption: "Green parks", sub: "In every sector" },
  { ...k(-430, 26, 178, -516, 8, 224), caption: "Society gates", sub: "19 societies on one boulevard" },
  { ...k(-690, 22, 150, -760, 10, 182), caption: "Lahore societies", sub: "7 more on the M-2" },
  { ...k(-300, 9, 196, -150, 6, 201) },
  { ...k(-60, 8, 206, 60, 32, 150) },
  { ...k(120, 40, 250, 60, 45, 150), caption: "Season Heights", sub: "Two towers, 22 and 18 floors" },
];
const SEG = 6.5; // har hisse ke second

export class CityControls {
  /** Pehli screen: Season Heights ke gird aahista chakkar (building ka auto tour) */
  mode: Mode = "showcase";
  private showA = 2.2;
  private showT = 0;
  /** Joystick / keyboard: x = daayen, y = aage (-1..1) */
  move = new THREE.Vector2();
  /** Upar / neeche (fly) */
  lift = 0;
  /** Teer wale buttons se ghoomna: -1 baayen, +1 daayen */
  turn = 0;
  /** Zameen par click: khud wahan tak chal kar jao */
  private auto: THREE.Vector3 | null = null;
  private autoStuck = 0;
  /** flyTo: kahan se kahan, kitni der, pohanch kar kya karna hai */
  private trip: { p0: THREE.Vector3; q0: THREE.Quaternion; p1: THREE.Vector3; q1: THREE.Quaternion; t: number; dur: number; after: "walk" | "fly" | "hold"; look: THREE.Vector3 } | null = null;
  /** Koi bhi chalne wala button / key dabi? (pehli dafa ka "aise chalo" ishara band karne ke liye) */
  onMoved: (() => void) | null = null;
  sprint = false;
  yaw = 0;
  pitch = 0;
  private keys = new Set<string>();
  private pos = new THREE.Vector3();
  private t = 0;
  private introP: THREE.CatmullRomCurve3;
  private introT: THREE.CatmullRomCurve3;
  private look = new THREE.Vector3();
  private fwd = new THREE.Vector3();
  private right = new THREE.Vector3();
  private colliders: Rect[];
  /** Tour khatam hone ke baad chakkar ka markaz */
  /** Tour ka naam neeche dikhane ke liye (CityStage sunta hai) */
  onCaption: ((t: string | null, sub?: string) => void) | null = null;
  private seg = -1;
  private cityP: THREE.CatmullRomCurve3;
  private cityT: THREE.CatmullRomCurve3;
  private orbitC = new THREE.Vector3(60, 0, 150);
  private orbitA = 0;
  private blend = 1;
  private fromP = new THREE.Vector3();
  private fromQ = new THREE.Quaternion();

  constructor(private camera: THREE.PerspectiveCamera, layout: CityLayout) {
    this.introP = new THREE.CatmullRomCurve3(INTRO.map((x) => x.p), false, "centripetal");
    this.introT = new THREE.CatmullRomCurve3(INTRO.map((x) => x.t), false, "centripetal");
    this.cityP = new THREE.CatmullRomCurve3(CITY.map((x) => x.p), true, "centripetal");
    this.cityT = new THREE.CatmullRomCurve3(CITY.map((x) => x.t), true, "centripetal");
    // takkar sirf zameen par khari cheezon se (map coords ko three me: z = -y)
    this.colliders = layout.colliders.map((r) => ({ x0: r.x0, x1: r.x1, y0: -r.y1, y1: -r.y0 }));
    // pehla frame hi Season Heights par (intro ki bulandi se nahi)
    this.showcasePose(this.camera.position, this.look, 0);
    this.camera.lookAt(this.look);
  }

  /** Season Heights ka auto tour: dono towers ke gird aahista chakkar, upar neeche */
  startShowcase() {
    this.mode = "showcase";
    this.auto = null;
    this.trip = null;
    this.onCaption?.(null);
    this.showA = Math.atan2(this.camera.position.z - 150, this.camera.position.x - 60);
    this.beginBlend();
  }
  private showcasePose(p: THREE.Vector3, look: THREE.Vector3, t: number) {
    const R = 125 + Math.sin(t * 0.045) * 25;
    // samne (boulevard) ki taraf zyada waqt: chakkar poora nahi, aage peeche jhoolta hai
    const a = Math.PI / 2 + Math.sin(this.showA + t * 0.05) * 1.15;
    p.set(60 + Math.cos(a) * R, 26 + (Math.sin(t * 0.06) * 0.5 + 0.5) * 55, 150 + Math.sin(a) * R);
    look.set(60, 30 + (Math.sin(t * 0.06) * 0.5 + 0.5) * 22, 150);
  }

  /** City tour shuru se (pehli jagah se, aahista blend) */
  startCityTour() {
    this.mode = "tour";
    this.t = INTRO_TIME;
    this.seg = -1;
    this.beginBlend();
  }

  /** Tour dobara shuru se (ya seedha chakkar se) */
  startTour(fromStart = true) {
    this.mode = "tour";
    this.t = fromStart ? 0 : INTRO_TIME;
    this.orbitA = Math.atan2(this.camera.position.z - this.orbitC.z, this.camera.position.x - this.orbitC.x);
    this.beginBlend();
  }

  /** Khud chalana: abhi jahan camera hai wahin se (walk me zameen par utar kar) */
  startExplore(mode: "walk" | "fly" = "walk") {
    this.camera.getWorldDirection(this.fwd);
    this.yaw = Math.atan2(-this.fwd.x, -this.fwd.z);
    this.pitch = Math.asin(THREE.MathUtils.clamp(this.fwd.y, -1, 1));
    this.pos.copy(this.camera.position);
    this.mode = mode;
    if (mode === "walk") {
      // boulevard ke footpath par, Season Heights ki taraf
      if (this.pos.y > 30) {
        this.pos.set(-40, EYE, 216);
        this.yaw = Math.atan2(-(60 - -40), -(150 - 216));
        this.pitch = 0.12;
      }
      this.beginBlend();
    }
  }

  setMode(m: "walk" | "fly") {
    if (this.mode === "tour" || this.mode === "showcase") return this.startExplore(m);
    if (this.mode === "travel" || this.mode === "hold") {
      this.trip = null;
      this.syncFromCamera();
    }
    this.auto = null;
    this.mode = m;
    if (m === "walk") this.pos.y = EYE;
  }

  /** Kisi jagah tak aaram se ur kar jao (Places buttons, building ki manzil). after: pohanch kar walk / fly / ruk jao */
  flyTo(pos: THREE.Vector3, look: THREE.Vector3, after: "walk" | "fly" | "hold") {
    const cam = this.camera;
    const m = new THREE.Matrix4().lookAt(pos, look, cam.up);
    const q1 = new THREE.Quaternion().setFromRotationMatrix(m);
    const d = cam.position.distanceTo(pos);
    this.auto = null;
    this.trip = { p0: cam.position.clone(), q0: cam.quaternion.clone(), p1: pos.clone(), q1, t: 0, dur: THREE.MathUtils.clamp(0.9 + d / 420, 1, 3), after, look: look.clone() };
    this.mode = "travel";
    this.blend = 1;
  }

  /** Zameen ke kisi point tak khud chalo (walk) ya uro (fly) */
  goTo(p: THREE.Vector3) {
    if (this.mode === "fly") {
      const h = this.pos.y;
      const dir = new THREE.Vector3(p.x - this.pos.x, 0, p.z - this.pos.z).normalize();
      this.flyTo(new THREE.Vector3(p.x - dir.x * 30, h, p.z - dir.z * 30), new THREE.Vector3(p.x, 0, p.z), "fly");
      return;
    }
    if (this.mode !== "walk") return;
    this.auto = new THREE.Vector3(p.x, EYE, p.z);
    this.autoStuck = 0;
  }
  get walkingTo() {
    return this.auto;
  }

  /** Mouse / ungli se dekhna (pixels) */
  lookBy(dx: number, dy: number, sens = 0.0024) {
    if (this.mode === "tour" || this.mode === "travel" || this.mode === "hold" || this.mode === "showcase") return;
    this.yaw -= dx * sens;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -1.35, 1.35);
  }

  keyDown(code: string) {
    this.keys.add(code);
    if (code === "KeyF" && this.mode !== "tour") this.setMode(this.mode === "walk" ? "fly" : "walk");
  }
  keyUp(code: string) {
    this.keys.delete(code);
  }
  clearKeys() {
    this.keys.clear();
    this.move.set(0, 0);
    this.lift = 0;
  }

  /** Camera jahan hai wahin se yaw / pitch / pos */
  private syncFromCamera() {
    this.camera.getWorldDirection(this.fwd);
    this.yaw = Math.atan2(-this.fwd.x, -this.fwd.z);
    this.pitch = Math.asin(THREE.MathUtils.clamp(this.fwd.y, -1, 1));
    this.pos.copy(this.camera.position);
  }

  private beginBlend() {
    this.blend = 0;
    this.fromP.copy(this.camera.position);
    this.fromQ.copy(this.camera.quaternion);
  }

  private collide(p: THREE.Vector3) {
    const r = 0.45;
    for (const c of this.colliders) {
      if (p.x < c.x0 - r || p.x > c.x1 + r || p.z < c.y0 - r || p.z > c.y1 + r) continue;
      // sab se qareeb kinaare se bahar dhakelo
      const dl = p.x - (c.x0 - r), dr = c.x1 + r - p.x, dt = p.z - (c.y0 - r), db = c.y1 + r - p.z;
      const m = Math.min(dl, dr, dt, db);
      if (m === dl) p.x = c.x0 - r;
      else if (m === dr) p.x = c.x1 + r;
      else if (m === dt) p.z = c.y0 - r;
      else p.z = c.y1 + r;
    }
  }

  update(dt: number) {
    dt = Math.min(dt, 0.1);
    const cam = this.camera;
    if (this.mode === "showcase") {
      this.showT += dt;
      const tgt = new THREE.Vector3();
      this.showcasePose(tgt, this.look, this.showT);
      if (this.blend < 1) {
        this.blend = Math.min(1, this.blend + dt / 2.2);
        const b = this.blend * this.blend * (3 - 2 * this.blend);
        cam.position.lerpVectors(this.fromP, tgt, b);
        const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(tgt, this.look, cam.up));
        cam.quaternion.slerpQuaternions(this.fromQ, q, b);
      } else {
        cam.position.copy(tgt);
        cam.lookAt(this.look);
      }
      return;
    }
    if (this.mode === "tour") {
      const intro = this.t < INTRO_TIME;
      this.t += dt;
      // aagaz khatam (Season Heights par): shehar ke tour tak narmi se, jhatka nahi
      if (intro && this.t >= INTRO_TIME) this.beginBlend();
      const tgtP = new THREE.Vector3();
      if (this.t < INTRO_TIME) {
        // aahista shuru, aahista khatam
        const u = this.t / INTRO_TIME;
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        this.introP.getPoint(e, tgtP);
        this.introT.getPoint(e, this.look);
        this.orbitA = Math.atan2(tgtP.z - this.orbitC.z, tgtP.x - this.orbitC.x);
      } else {
        // City tour: har hissa aahista shuru, aahista khatam (jagah par thora rukne jaisa)
        const s = this.t - INTRO_TIME;
        const n = CITY.length;
        const i = Math.floor(s / SEG) % n;
        const u = (s % SEG) / SEG;
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const p = (i + e) / n;
        this.cityP.getPoint(p, tgtP);
        this.cityT.getPoint(p, this.look);
        if (i !== this.seg) {
          this.seg = i;
          const c = CITY[i];
          if (c.caption) this.onCaption?.(c.caption, c.sub);
          else this.onCaption?.(null);
        }
      }
      if (this.blend < 1) {
        this.blend = Math.min(1, this.blend + dt / 2);
        const b = this.blend * this.blend * (3 - 2 * this.blend);
        cam.position.lerpVectors(this.fromP, tgtP, b);
        const q = new THREE.Quaternion();
        const m = new THREE.Matrix4().lookAt(tgtP, this.look, cam.up);
        q.setFromRotationMatrix(m);
        cam.quaternion.slerpQuaternions(this.fromQ, q, b);
      } else {
        cam.position.copy(tgtP);
        cam.lookAt(this.look);
      }
      return;
    }

    if (this.mode === "travel" && this.trip) {
      const tr = this.trip;
      tr.t += dt;
      const u = Math.min(1, tr.t / tr.dur);
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      // beech me thora upar utho (lambe safar me shehar nazar aaye)
      const arc = Math.sin(u * Math.PI) * Math.min(60, tr.p0.distanceTo(tr.p1) * 0.12);
      cam.position.lerpVectors(tr.p0, tr.p1, e);
      cam.position.y += arc;
      cam.quaternion.slerpQuaternions(tr.q0, tr.q1, Math.min(1, e * 1.3));
      if (u >= 1) {
        this.trip = null;
        this.syncFromCamera();
        this.mode = tr.after;
        if (tr.after === "walk") this.pos.y = EYE;
      }
      return;
    }
    if (this.mode === "hold") return;

    // keyboard + joystick + teer wale buttons
    const K = this.keys;
    let mx = this.move.x, my = this.move.y, lift = this.lift;
    if (K.has("KeyW") || K.has("ArrowUp")) my += 1;
    if (K.has("KeyS") || K.has("ArrowDown")) my -= 1;
    if (K.has("KeyD") || K.has("ArrowRight")) mx += 1;
    if (K.has("KeyA") || K.has("ArrowLeft")) mx -= 1;
    if (K.has("Space")) lift += 1;
    if (K.has("KeyC") || K.has("ControlLeft")) lift -= 1;
    let fast = this.sprint || K.has("ShiftLeft") || K.has("ShiftRight");
    if (K.has("KeyQ")) this.yaw += dt * 1.7;
    if (K.has("KeyE")) this.yaw -= dt * 1.7;
    this.yaw -= this.turn * dt * 1.7;
    if (Math.abs(mx) + Math.abs(my) + Math.abs(lift) + Math.abs(this.turn) > 0.05) {
      this.auto = null; // khud chala to khud-ba-khud chalna band
      this.onMoved?.();
    }
    // zameen par click ki hui jagah ki taraf: rukh mor kar aage
    if (this.auto) {
      const dx = this.auto.x - this.pos.x, dz = this.auto.z - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.2 || this.autoStuck > 1.2) this.auto = null;
      else {
        const want = Math.atan2(-dx, -dz);
        let dy = want - this.yaw;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        this.yaw += dy * Math.min(1, dt * 4);
        this.pitch += (0 - this.pitch) * Math.min(1, dt * 2);
        my = Math.abs(dy) < 1.2 ? Math.min(1, dist / 4) : 0;
        fast = dist > 40;
      }
    }
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    const fly = this.mode === "fly";
    const speed = fly ? (fast ? FLY_FAST : FLY) : fast ? SPRINT : WALK;
    this.fwd.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.right.set(-this.fwd.z, 0, this.fwd.x);
    if (fly) {
      // urte waqt jidhar dekho udhar hi jao
      const f = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
      this.pos.addScaledVector(f, my * speed * dt).addScaledVector(this.right, mx * speed * dt);
      this.pos.y = THREE.MathUtils.clamp(this.pos.y + lift * speed * 0.7 * dt, 2.5, 900);
    } else {
      this.pos.addScaledVector(this.fwd, my * speed * dt).addScaledVector(this.right, mx * speed * dt);
      this.pos.y = EYE;
      const before = this.pos.clone();
      this.collide(this.pos);
      // deewar se takra kar ruk gaye? to khud chalna band
      if (this.auto && my > 0.2 && this.pos.distanceTo(before) > speed * dt * 0.6) this.autoStuck += dt;
    }
    // shehar ki hadd
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -1500, 1500);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -1500, 1500);

    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));
    if (this.blend < 1) {
      this.blend = Math.min(1, this.blend + dt / 1.4);
      const b = this.blend * this.blend * (3 - 2 * this.blend);
      cam.position.lerpVectors(this.fromP, this.pos, b);
      cam.quaternion.slerpQuaternions(this.fromQ, q, b);
    } else {
      // chalte waqt halka sa jhoolna (qadam), khara ho to nahi
      const bob = !fly && len > 0.1 ? Math.sin(performance.now() / (fast ? 120 : 170)) * (fast ? 0.05 : 0.03) : 0;
      cam.position.set(this.pos.x, this.pos.y + bob, this.pos.z);
      cam.quaternion.copy(q);
    }
  }

  /** Minimap ke liye: jagah aur rukh (three coords) */
  where() {
    const p = this.mode === "walk" || this.mode === "fly" ? this.pos : this.camera.position;
    this.camera.getWorldDirection(this.fwd);
    return { x: p.x, z: p.z, heading: Math.atan2(this.fwd.x, -this.fwd.z) };
  }
}