// FILE PATH: features/isb/engine/tower.ts   (REPLACE)
//
// Season Heights: 2 towers (22 aur 18 manzil), neeche dukanein, chhat par pool. Khirkiyon ke andar asli kamron ki
// tasveer hai (rooms-night.webp) jo camera ke sath gehrai se hilti hai, is liye andar ka ghar sach me nazar aata hai.
// select(): chuni hui manzil roshan, baaqi thori madham.
import * as THREE from "three";
import { Build, rng } from "./geo";
import { sm } from "./glsl";
import { TOWERS, type TowerId } from "./tower-data";

export const FH = 2;
export const POD = 6.4;
const W = 27, D = 14.5;

export interface Tower3D {
  center: THREE.Vector3;
  /** floor 0 = lobby, 1 = gym, 2.. = flats, top + 1 = chhat */
  floorY: (floor: number) => number;
  towerX: (t: TowerId) => number;
  select: (s: { tower: TowerId; floor: number } | null) => void;
  /** scene me mouse kis manzil par hai */
  pick: (ray: THREE.Raycaster) => { tower: TowerId; floor: number } | null;
  dispose: () => void;
}

const floorY = (f: number) => (f <= 0 ? 0 : f === 1 ? 3.4 : POD + (f - 2) * FH);

export async function createTower(scene: THREE.Scene, body: THREE.Material, X: number, Z: number, lamps: number[]): Promise<Tower3D> {
  const rooms = await new THREE.TextureLoader().loadAsync("/images/hero/rooms-night.webp");
  rooms.colorSpace = THREE.NoColorSpace;
  rooms.generateMipmaps = true;
  rooms.minFilter = THREE.LinearMipmapLinearFilter;
  rooms.anisotropy = 4;
  const b = new Build(), rnd = rng(77);
  const CREAM = "#efe4d2", STONE = "#8a745b", DARK = "#2a2724", WARM = "#ffab52";
  // sheeshe: [jagah, uv, manzil/tower, seed]
  const gp: number[] = [], gn: number[] = [], gu: number[] = [], gs: number[] = [];
  const pane = (x: number, y: number, z: number, w: number, h: number, dir: 0 | 1 | 2 | 3, floor: number, tw: number, seed: number) => {
    const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][dir], t = [n[1], -n[0]];
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      gp.push(x + t[0] * (u - 0.5) * w, y + v * h, z + t[1] * (u - 0.5) * w);
      gn.push(n[0], 0, n[1]);
      gu.push(u, v, w / h);
      gs.push(floor, tw, seed);
    }
  };

  // ---- podium: dukanein, lobby ----
  // sehan: patthar ka farsh, lawn, baar, gol chakkar, khari gaariyan
  b.box(X, 0, Z + 5, 118, 0.35, 70, "#8d8372", 0);
  for (let i = 0; i < 14; i++) b.box(X - 54 + i * 8.3, 0.35, Z + 26, 0.25, 0.03, 27, "#5f574a", 0);
  b.box(X, 0.35, Z + 30.5, 118, 0.05, 7.5, "#34333a", 0);
  for (const s of [-1, 1]) {
    b.box(X + s * 33, 0.35, Z + 22.8, 40, 0.3, 6.2, "#22401a", 0);
    for (const q of [-1, 1]) b.box(X + s * 33, 0.35, Z + 22.8 + q * 3.2, 40.6, 0.95, 0.5, "#1a3114", 0);
    b.box(X + s * 50.5, 0.35, Z, 14, 0.3, 24, "#22401a", 0);
    for (let i = 0; i < 9; i++) {
      const cx = X + s * (15 + i * 4.6), col = ["#e8e6e2", "#1c1d22", "#8b8f96", "#6e1d18", "#d9d6cf"][(i * 3 + (s > 0 ? 1 : 0)) % 5];
      if ((i + (s > 0 ? 0 : 1)) % 4 === 3) continue;
      b.box(cx, 0.62, Z + 36.6, 1.75, 0.6, 4.1, col, 0).box(cx, 1.2, Z + 36.8, 1.5, 0.5, 2.2, "#15181d", 0);
      for (const w of [-0.6, 0.6]) b.box(cx + w, 0.85, Z + 38.68, 0.34, 0.16, 0.05, "#ff2a12", 2);
    }
  }
  b.cyl(X, 0.35, Z + 24.4, 6.4, 6.2, 0.5, "#d8ccb6", 3, 28).cyl(X, 0.85, Z + 24.4, 5.6, 5.6, 0.04, "#1c8d99", 2, 28).cyl(X, 0.85, Z + 24.4, 1.2, 0.9, 1.7, "#e9dfcc", 3, 14).cyl(X, 2.5, Z + 24.4, 2.4, 2.6, 0.18, "#e9dfcc", 3, 18);
  for (let i = 0; i < 14; i++) lamps.push(X + Math.cos(i * 0.449) * 5.7, 1, Z + 24.4 + Math.sin(i * 0.449) * 5.7, 0.5);
  b.box(X, 0.35, Z, 82, 5.6, 25, DARK, 0).box(X, 5.95, Z, 84, 0.5, 27, CREAM, 3).box(X, 5.86, Z + 0.1, 83.6, 0.12, 26.7, WARM, 2);
  for (let i = 0; i < 20; i++) {
    const x = X - 39.4 + i * 4.15, lobby = i > 7 && i < 12;
    if (!lobby) {
      pane(x, 0.5, Z + 12.62, 3.75, 2.5, 0, 0, 2, rnd());
      b.box(x, 3.0, Z + 12.6, 3.8, 0.42, 0.2, ["#ff9a3c", "#ffd9a0", "#ff7a1c", "#ffe9c8"][i % 4], 2);
    }
    pane(x, 3.7, Z + 12.62, 3.75, 2.0, 0, 1, 2, rnd());
    b.box(x + 2.07, 0.35, Z + 12.8, 0.34, 5.6, 0.7, STONE, 3);
    pane(x, 0.8, Z - 12.62, 3.75, 4.6, 2, 0, 2, rnd());
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) pane(X + s * 41.12, 0.6, Z - 9.6 + i * 4.8, 4.4, 5, s > 0 ? 1 : 3, 0, 2, rnd());
  pane(X, 0.4, Z + 12.7, 16, 3, 0, 0, 2, 0.62);
  b.box(X, 3.5, Z + 15.4, 20, 0.42, 6.4, CREAM, 3).box(X, 3.44, Z + 15.4, 19.4, 0.08, 6, "#ffd08a", 2);
  for (const s of [-9, 9]) b.box(X + s, 0.35, Z + 18, 0.5, 3.2, 0.5, STONE, 3);

  // ---- naam ----
  {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 96;
    const g = c.getContext("2d")!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 1024, 96);
    g.fillStyle = "#fff";
    g.font = "700 76px 'Plus Jakarta Sans', Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SEASON HEIGHTS", 512, 52);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 2.44),
      sm({ transparent: true, depthWrite: false, uniforms: { t: { value: t } }, vertex: "varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragment: "varying vec2 q; uniform sampler2D t; void main(){ float a = texture2D(t, q).r; gl_FragColor = vec4(mix(vec3(1.0, 0.80, 0.52), vec3(0.09, 0.07, 0.05), uDay), a); }" }),
    );
    m.position.set(X, 8.1, Z + 14);
    scene.add(m);
  }

  // ---- podium ki chhat: pool, bagh ----
  const deckY = 6.45;
  b.box(X, deckY, Z + 1, 12, 0.5, 15, STONE, 3).box(X, deckY + 0.5, Z + 1, 10.6, 0.06, 13.6, "#23b9c4", 2);

  // ---- towers ----
  (Object.keys(TOWERS) as TowerId[]).forEach((id, ti) => {
    const T = TOWERS[id], cx = X + T.dx, z = Z - 1, top = floorY(T.floors) + FH;
    b.box(cx, POD, z, W - 2.4, top - POD, D - 2.4, DARK, 0);
    const bays = 8, bw = W / bays, sb = 4, sw = D / sb;
    for (let f = 2; f <= T.floors; f++) {
      const y = floorY(f);
      // chhat ki patti + us ke neeche chhupi peeli roshni
      b.box(cx, y - 0.13, z, W + 0.5, 0.26, D + 0.5, CREAM, 3);
      for (let i = 0; i < bays; i++) {
        const x = cx - W / 2 + (i + 0.5) * bw, seed = rnd(), bal = (i + (f % 2)) % 2 === 0;
        for (const s of [1, -1] as const) {
          pane(x, y + 0.13, z + s * (D / 2 - (bal ? 0.55 : 0.12)), bw - 0.22, FH - 0.27, s > 0 ? 0 : 2, f, ti, s > 0 ? seed : rnd());
          if (bal) {
            b.box(x, y - 0.1, z + s * (D / 2 + 0.75), bw - 0.12, 0.2, 1.5, CREAM, 3);
            b.box(x, y + 0.72, z + s * (D / 2 + 1.46), bw - 0.12, 0.07, 0.07, "#8f8577", 3);
            for (let k = 0; k < 7; k++) b.box(x - bw / 2 + 0.2 + (k * (bw - 0.4)) / 6, y + 0.1, z + s * (D / 2 + 1.46), 0.035, 0.62, 0.035, "#7d7466", 3);
          }
        }
      }
      for (let i = 0; i < sb; i++) for (const s of [1, -1] as const) pane(cx + s * (W / 2 - 0.12), y + 0.13, z - D / 2 + (i + 0.5) * sw, sw - 0.3, FH - 0.27, s > 0 ? 1 : 3, f, ti, rnd());
    }
    // khari pattiyan
    for (let i = 0; i <= bays; i++) for (const s of [1, -1]) b.box(cx - W / 2 + i * bw, POD - 0.1, z + s * (D / 2 + 0.06), i % 4 === 0 ? 0.62 : 0.24, top - POD + (i % 4 === 0 ? 3 : 0.2), 0.46, i % 4 === 0 ? CREAM : STONE, 3);
    for (let i = 0; i <= sb; i++) for (const s of [1, -1]) b.box(cx + s * (W / 2 + 0.06), POD - 0.1, z - D / 2 + i * sw, 0.46, top - POD + (i % 4 === 0 ? 3 : 0.2), i % 4 === 0 ? 0.62 : 0.24, i % 4 === 0 ? CREAM : STONE, 3);
    // chhat
    b.box(cx, top - 0.13, z, W + 0.7, 0.4, D + 0.7, CREAM, 3).box(cx, top + 0.27, z, W + 0.2, 0.05, D + 0.2, "#5b4a38", 3);
    for (const s of [1, -1]) {
      b.box(cx, top + 2.75, z + s * (D / 2 + 0.06), W + 0.9, 0.34, 0.6, CREAM, 3).box(cx, top + 2.66, z + s * (D / 2 + 0.06), W + 0.6, 0.09, 0.4, WARM, 2);
      b.box(cx + s * (W / 2 + 0.06), top + 2.75, z, 0.6, 0.34, D + 0.9, CREAM, 3).box(cx + s * (W / 2 + 0.06), top + 2.66, z, 0.4, 0.09, D + 0.6, WARM, 2);
    }
    b.box(cx + 4, top + 0.3, z - 1, 7, 2.7, 6, STONE, 1).box(cx - 6, top + 0.3, z + 2, 9, 0.3, 4.4, STONE, 3).box(cx - 6, top + 0.6, z + 2, 8.2, 0.05, 3.7, "#2cc4cf", 2);
    for (let i = 0; i < 9; i++) for (const s of [1, -1]) lamps.push(cx - 12 + i * 3, top + 0.9, z + s * 6.4, 0.42);
    lamps.push(cx + 4, top + 6, z - 1, 0.7);
    b.box(cx + 4, top + 3, z - 1, 0.12, 3, 0.12, "#777", 0);
  });
  for (let i = 0; i < 15; i++) lamps.push(X - 56 + i * 8, 2.2, Z + 27, 0.9, X - 56 + i * 8, 2.2, Z + 19.5, 0.55);
  // saamne ke darakht (khajoor)
  for (let i = 0; i < 16; i++) {
    const x = X - 54 + i * 7.2, z = Z + 23.2 + (i % 2) * 0.8, h = 4.6 + rnd() * 1.4;
    if (Math.abs(x - X) < 8) continue;
    b.cyl(x, 0.3, z, 0.28, 0.17, h, "#6a5338", 3, 6);
    for (let k = 0; k < 11; k++) {
      const a = k * 0.571 + rnd() * 0.3, r = 2.1 + rnd() * 0.5, c = Math.cos(a), s = Math.sin(a), y = h + 0.3;
      b.tri([x, y, z], [x + c * r * 0.55 - s * 0.32, y + 0.75, z + s * r * 0.55 + c * 0.32], [x + c * r, y - 0.35, z + s * r], k % 2 ? "#33481f" : "#435a27", 3);
      b.tri([x, y, z], [x + c * r, y - 0.35, z + s * r], [x + c * r * 0.55 + s * 0.32, y + 0.75, z + s * r * 0.55 - c * 0.32], "#3a5123", 3);
    }
  }
  const mesh = new THREE.Mesh(b.geometry(), body);
  scene.add(mesh);

  // ---- sheesha: kamre ki tasveer gehrai ke sath ----
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(gn, 3));
  g.setAttribute("aU", new THREE.Float32BufferAttribute(gu, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(gs, 3));
  const sel = { value: new THREE.Vector3(-1, -1, 0) };
  const gm = sm({
    uniforms: { t: { value: rooms }, uSel: sel },
    vertex: `attribute vec3 aU, aS; varying vec3 vU, vP, vN; flat varying vec3 vS; void main(){ vU = aU; vS = aS; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: `uniform sampler2D t; uniform vec3 uSel; varying vec3 vU, vP, vN; flat varying vec3 vS;
      void main(){ vec3 v = normalize(vP - cameraPosition); vec3 T = vec3(vN.z, 0.0, -vN.x); float dz = max(0.12, -dot(v, vN)); vec2 sh = clamp(vec2(dot(v, T) / vU.z, v.y) / dz, -1.5, 1.5);
        float r = vS.z, id = floor(fract(r * 57.0) * 8.0); bool shop = vS.y > 1.5;
        vec2 q = 0.5 + (vU.xy - 0.5) * vec2(0.66, 0.70) + sh * vec2(0.16, 0.15); q = clamp(q, 0.02, 0.98);
        vec2 at = (vec2(mod(id, 4.0), 1.0 - floor(id / 4.0)) + q) / vec2(4.0, 2.0);
        vec3 room = textureGrad(t, at, dFdx(vU.xy) * 0.2, dFdy(vU.xy) * 0.35).rgb; room = pow(room, vec3(2.2));
        float me = uSel.z > 0.5 && abs(vS.x - uSel.x) < 0.5 && abs(vS.y - uSel.y) < 0.5 ? 1.0 : 0.0;
        float on = max(me, shop ? 1.0 : mix(0.09, 1.0, step(0.2, fract(r * 13.7))));
        float dimr = 0.5 + 0.75 * fract(r * 31.0);
        vec3 c = room * vec3(1.32, 0.84, 0.42) * (shop ? 1.35 : 1.3) * mix(dimr, 1.35, me) * on; c = mix(c, room * vec3(0.52, 0.48, 0.42) * (shop ? 1.3 : 1.0) * (0.6 + 0.4 * dimr), uDay * (1.0 - 0.7 * me));
        // parde
        float cu = smoothstep(0.17, 0.13, min(vU.x, 1.0 - vU.x)) * step(0.35, fract(r * 91.0)); c = mix(c, mix(vec3(0.75, 0.50, 0.27), vec3(0.42, 0.38, 0.32), uDay) * (0.6 + 0.4 * sin(vU.x * 210.0)) * on * dimr, cu * 0.8);
        // chaukhat
        vec2 w = fwidth(vU.xy); float fr = max(1.0 - smoothstep(0.018, 0.018 + w.x, abs(vU.x - 0.5)), max(1.0 - smoothstep(0.02, 0.02 + w.x, min(vU.x, 1.0 - vU.x)), 1.0 - smoothstep(0.03, 0.03 + w.y, min(vU.y, 1.0 - vU.y))));
        vec3 rf = reflect(v, vN); float F = mix(0.05, 0.16, uDay) + 0.6 * pow(1.0 - dz, 4.0); c = c * (1.0 - F) + skyCol(vec3(rf.x, abs(rf.y), rf.z)) * F * 0.9 + vec3(0.006, 0.008, 0.014);
        c = mix(c, vec3(0.035, 0.030, 0.027) * (1.0 + 0.8 * uDay), fr * 0.92);
        if (uSel.z > 0.5) c *= me > 0.5 ? 1.45 : 0.42;
        gl_FragColor = outc(haze(c, vP), 1.0); }`,
  });
  const glass = new THREE.Mesh(g, gm);
  scene.add(glass);

  // chuni hui manzil ke gird narangi lakeer
  const rb = new Build(), rw = W + 3.4, rd = D + 3.4;
  for (const s of [-1, 1]) rb.box(0, 0, (s * rd) / 2, rw, 0.13, 0.13, "#ff5a00", 2).box((s * rw) / 2, 0, 0, 0.13, 0.13, rd, "#ff5a00", 2);
  const ring = new THREE.Mesh(rb.geometry(), body);
  const ring2 = ring.clone();
  ring.visible = ring2.visible = false;
  scene.add(ring, ring2);
  const boxes = (Object.keys(TOWERS) as TowerId[]).map((id) => {
    const top = floorY(TOWERS[id].floors) + FH;
    return { id, box: new THREE.Box3(new THREE.Vector3(X + TOWERS[id].dx - W / 2 - 1.5, POD, Z - 1 - D / 2 - 1.5), new THREE.Vector3(X + TOWERS[id].dx + W / 2 + 1.5, top + 3, Z - 1 + D / 2 + 1.5)), top };
  });
  const pod = new THREE.Box3(new THREE.Vector3(X - 42, 0, Z - 13), new THREE.Vector3(X + 42, POD, Z + 14));

  return {
    center: new THREE.Vector3(X, 26, Z),
    floorY,
    towerX: (t) => X + TOWERS[t].dx,
    select: (s) => {
      if (!s) {
        sel.value.set(-1, -1, 0);
        ring.visible = ring2.visible = false;
        return;
      }
      const T = TOWERS[s.tower], roof = s.floor > T.floors, y = floorY(s.floor), shop = s.floor < 2;
      sel.value.set(s.floor, shop ? 2 : s.tower === "A" ? 0 : 1, roof ? 0 : 1);
      ring.visible = ring2.visible = !shop;
      const x = X + T.dx;
      ring.position.set(x, y + (roof ? 0.4 : 0), Z - 1);
      ring2.position.set(x, y + FH + (roof ? 1.1 : 0), Z - 1);
    },
    pick: (ray) => {
      const hit = new THREE.Vector3();
      let best: { tower: TowerId; floor: number } | null = null, bd = Infinity;
      for (const o of boxes) {
        if (!ray.ray.intersectBox(o.box, hit)) continue;
        const d = hit.distanceTo(ray.ray.origin);
        if (d > bd) continue;
        bd = d;
        best = { tower: o.id, floor: hit.y > o.top ? TOWERS[o.id].floors + 1 : Math.min(TOWERS[o.id].floors + 1, 2 + Math.floor((hit.y - POD) / FH)) };
      }
      if (ray.ray.intersectBox(pod, hit) && hit.distanceTo(ray.ray.origin) < bd) best = { tower: hit.x < X ? "A" : "B", floor: hit.y > 3.5 ? 1 : 0 };
      return best;
    },
    dispose: () => {
      rooms.dispose();
      g.dispose();
      gm.dispose();
    },
  };
}