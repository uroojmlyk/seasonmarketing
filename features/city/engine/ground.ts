// FILE PATH: features/city/engine/ground.ts   (NEW)
//
// Zameen aur sarkein naqshe (layout.json) se, browser me banti hain (koi bari file nahi):
// - Asphalt sarkein, curb wale footpath (pavers), boulevard ka hara median, park ke raaste, markaz ki parking.
// - Sarak ki safed lakeerein: lane ke dash, kinare ki lakeer, zebra crossing, parking ki lakeerein.
// - Bari zameen (ghaas, kahin sukhi) aur shimal me Margalla jaisi pahariyan (asli oonchai ke sath).
// Sab merge hote hain: har material ka sirf ek draw call.
import * as THREE from "three";
import { cityMaterial, texSet } from "./materials";
import type { CityLayout, Rect } from "./types";

/** Merge karne wala jama-khana: world meter me UV (tile size material se) */
class Geo {
  p: number[] = [];
  n: number[] = [];
  uv: number[] = [];
  c: number[] = [];
  i: number[] = [];
  constructor(private tile: number) {}
  quad(a: number[], b: number[], c: number[], d: number[], nrm: number[], color?: number[]) {
    const base = this.p.length / 3;
    for (const v of [a, b, c, d]) {
      this.p.push(v[0], v[1], v[2]);
      this.n.push(nrm[0], nrm[1], nrm[2]);
      const ax = Math.abs(nrm[1]) > 0.5 ? [v[0], v[2]] : Math.abs(nrm[0]) > 0.5 ? [v[2], v[1]] : [v[0], v[1]];
      this.uv.push(ax[0] / this.tile, ax[1] / this.tile);
      if (color) this.c.push(color[0], color[1], color[2]);
    }
    this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  /** Map rect ka upar wala face (three: z = -y) */
  top(r: Rect, h: number) {
    this.quad([r.x0, h, -r.y0], [r.x1, h, -r.y0], [r.x1, h, -r.y1], [r.x0, h, -r.y1], [0, 1, 0]);
  }
  sides(r: Rect, h0: number, h1: number) {
    const { x0, x1 } = r;
    const z0 = -r.y0, z1 = -r.y1;
    this.quad([x0, h0, z0], [x1, h0, z0], [x1, h1, z0], [x0, h1, z0], [0, 0, 1]);
    this.quad([x1, h0, z1], [x0, h0, z1], [x0, h1, z1], [x1, h1, z1], [0, 0, -1]);
    this.quad([x1, h0, z0], [x1, h0, z1], [x1, h1, z1], [x1, h1, z0], [1, 0, 0]);
    this.quad([x0, h0, z1], [x0, h0, z0], [x0, h1, z0], [x0, h1, z1], [-1, 0, 0]);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.c.length) g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}

const named = (name: string) => cityMaterial(new THREE.MeshStandardMaterial({ name }));

/** Chhoti deterministic noise (pahar, zameen ka rang) */
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, oct = 5) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x * f, y * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s;
}

export function buildGround(L: CityLayout) {
  const group = new THREE.Group();
  group.name = "ground";

  // ---- sarkein ----
  const road = new Geo(4);
  for (const r of L.roads) road.top(r, 0.03);
  // markaz ki parking (asphalt)
  for (const b of L.blocks) if (b.kind === "markaz") road.top({ x0: b.x0 + 3, y0: b.y0 + 22, x1: b.x1 - 3, y1: b.y1 - 22 }, 0.03);
  const roadMesh = new THREE.Mesh(road.build(), named("asphalt"));
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // ---- footpath (upar pavers, kinare par concrete curb) ----
  const walkTop = new Geo(2);
  const curb = new Geo(2);
  for (const w of L.walks) {
    walkTop.top(w, 0.16);
    curb.sides(w, 0.0, 0.16);
  }
  const walkMesh = new THREE.Mesh(walkTop.build(), named("pavers"));
  const curbMesh = new THREE.Mesh(curb.build(), named("concrete"));
  walkMesh.receiveShadow = curbMesh.receiveShadow = true;
  group.add(walkMesh, curbMesh);

  // ---- median + park + plots ki zameen (ghaas) ----
  const lawn = new Geo(6);
  const lawnCurb = new Geo(2);
  for (const m of L.medians) {
    lawn.top(m, 0.24);
    lawnCurb.sides(m, 0, 0.24);
  }
  for (const b of L.blocks) {
    const inner = { x0: b.x0 + L.walk, y0: b.y0 + L.walk, x1: b.x1 - L.walk, y1: b.y1 - L.walk };
    if (b.kind === "park" || b.kind === "mosque" || b.kind === "season-heights") lawn.top(inner, 0.1);
    if (b.kind === "markaz" || b.kind === "plaza-row") {
      walkTop.top(inner, 0.12);
    }
  }
  const lawnMesh = new THREE.Mesh(lawn.build(), named("grass"));
  const lawnCurbMesh = new THREE.Mesh(lawnCurb.build(), named("concrete"));
  lawnMesh.receiveShadow = lawnCurbMesh.receiveShadow = true;
  group.add(lawnMesh, lawnCurbMesh);

  // park ke andar raaste
  const paths = new Geo(2);
  for (const b of L.blocks) {
    if (b.kind !== "park") continue;
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    paths.top({ x0: b.x0 + 3, y0: cy - 1.6, x1: b.x1 - 3, y1: cy + 1.6 }, 0.13);
    paths.top({ x0: cx - 1.6, y0: b.y0 + 3, x1: cx + 1.6, y1: b.y1 - 3 }, 0.13);
  }
  const pathMesh = new THREE.Mesh(paths.build(), named("pavers"));
  pathMesh.receiveShadow = true;
  group.add(pathMesh);

  // ---- safed lakeerein ----
  const paint = new Geo(1);
  const line = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    if (Math.abs(y1 - y0) < 1e-3) paint.top({ x0: Math.min(x0, x1), y0: y0 - w / 2, x1: Math.max(x0, x1), y1: y0 + w / 2 }, 0.045);
    else paint.top({ x0: x0 - w / 2, y0: Math.min(y0, y1), x1: x0 + w / 2, y1: Math.max(y0, y1) }, 0.045);
  };
  const B = L.blvdY;
  for (let x = -2100; x < 2100; x += 12) {
    for (const off of [-9.5 + 3.5, 9.5 - 3.5].map((o) => o)) line(x, B + (off > 0 ? 8.55 : -8.55), x + 6, B + (off > 0 ? 8.55 : -8.55), 0.15);
  }
  line(-2100, B + 4.5, 2100, B + 4.5, 0.18);
  line(-2100, B - 4.5, 2100, B - 4.5, 0.18);
  line(-2100, B + L.blvdHalf - 0.4, 2100, B + L.blvdHalf - 0.4, 0.15);
  line(-2100, B - L.blvdHalf + 0.4, 2100, B - L.blvdHalf + 0.4, 0.15);
  for (const r of L.roads) {
    if (r.kind !== "street") continue;
    const horiz = r.x1 - r.x0 > r.y1 - r.y0;
    const len = horiz ? r.x1 - r.x0 : r.y1 - r.y0;
    for (let s = 6; s < len - 6; s += 9) {
      if (horiz) line(r.x0 + s, (r.y0 + r.y1) / 2, r.x0 + s + 4, (r.y0 + r.y1) / 2, 0.12);
      else line((r.x0 + r.x1) / 2, r.y0 + s, (r.x0 + r.x1) / 2, r.y0 + s + 4, 0.12);
    }
  }
  // boulevard par zebra crossing (har N-S sarak ke saamne)
  for (const x of L.ns) {
    for (let k = -6; k <= 6; k++) {
      const yy = B + k * 2.2;
      if (Math.abs(yy - B) < 4.2) continue;
      paint.top({ x0: x - 3, y0: yy - 0.5, x1: x + 3, y1: yy + 0.5 }, 0.045);
    }
  }
  // markaz parking ki lakeerein
  for (const b of L.blocks) {
    if (b.kind !== "markaz") continue;
    const cy = (b.y0 + b.y1) / 2;
    for (let x = b.x0 + 6; x < b.x1 - 6; x += 2.6) {
      line(x, cy + 0.6, x, cy + 5.6, 0.1);
      line(x, cy - 5.6, x, cy - 0.6, 0.1);
    }
  }
  const paintMat = new THREE.MeshStandardMaterial({ name: "paint", color: new THREE.Color(0.86, 0.86, 0.82), roughness: 0.65, polygonOffset: true, polygonOffsetFactor: -2 });
  const paintMesh = new THREE.Mesh(paint.build(), paintMat);
  paintMesh.receiveShadow = true;
  group.add(paintMesh);

  // ---- bari zameen: ghaas, kahin sukhi mitti (vertex rang se) ----
  const G = 13000, seg = 220;
  const plane = new THREE.PlaneGeometry(G, G, seg, seg);
  plane.rotateX(-Math.PI / 2);
  const pos = plane.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const uv = plane.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const n = fbm(x / 300, z / 300, 4);
    const dry = THREE.MathUtils.smoothstep(n, 0.42, 0.66);
    const shade = 0.7 + 0.45 * fbm(x / 60 + 7, z / 60, 3);
    col.push((0.85 + dry * 0.9) * shade, (0.85 + dry * 0.3) * shade, (0.7 + dry * 0.05) * shade);
    uv.setXY(i, x / 6, z / 6);
    pos.setY(i, -0.02);
  }
  plane.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const grass = texSet("grass");
  const groundMat = new THREE.MeshStandardMaterial({ name: "ground", map: grass.map, normalMap: grass.normalMap, roughnessMap: grass.roughnessMap, vertexColors: true, roughness: 1, color: new THREE.Color(0.95, 0.95, 0.95) });
  const groundMesh = new THREE.Mesh(plane, groundMat);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // ---- Margalla: shimal me pahar (three: -z), aur beech ki choti pahariyan ----
  // H0: pahar kahan se uthte hain (shehar ke qareeb, jaise Islamabad ke sectors ke peeche)
  const W = 15000, D = 5200, sx = 200, sz = 80, H0 = 1150;
  const hills = new THREE.PlaneGeometry(W, D, sx, sz);
  hills.rotateX(-Math.PI / 2);
  hills.translate(0, 0, -(H0 + D / 2));
  const hp = hills.attributes.position as THREE.BufferAttribute;
  const hc: number[] = [];
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i), z = hp.getZ(i);
    const north = -z; // map y
    const t = THREE.MathUtils.clamp((north - H0) / 2400, 0, 1);
    const ridge = Math.pow(Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5), 1.6);
    const n = fbm(x / 1400, z / 1400, 5);
    const d = fbm(x / 320 + 3, z / 320, 4);
    let h = ridge * (300 + 330 * n) + 90 * d * ridge + 30 * fbm(x / 600, z / 900, 3) * t;
    if (north < H0 + 250) h *= THREE.MathUtils.smoothstep(north, H0, H0 + 250);
    hp.setY(i, h - 2);
    const rock = THREE.MathUtils.smoothstep(d, 0.62, 0.78) * ridge;
    const g = 0.55 + 0.35 * fbm(x / 150, z / 150, 3);
    hc.push((0.16 + rock * 0.3) * g, (0.22 + rock * 0.18) * g, (0.1 + rock * 0.12) * g);
  }
  hills.setAttribute("color", new THREE.Float32BufferAttribute(hc, 3));
  hills.computeVertexNormals();
  const hillMesh = new THREE.Mesh(hills, new THREE.MeshStandardMaterial({ name: "hills", vertexColors: true, roughness: 1, metalness: 0 }));
  hillMesh.receiveShadow = true;
  group.add(hillMesh);

  return group;
}