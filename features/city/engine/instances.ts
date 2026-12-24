// FILE PATH: features/city/engine/instances.ts   (NEW)
//
// Ek hi model ki sainkron copies (ghar, darakht, lights, gaariyan) GPU instancing se: har material ka
// ek draw call. LOD: camera ke paas wale poori detail (hi), door wale halke (lo). Har ~0.25 second
// dobara chhantai hoti hai (sirf matrices badalti hain, geometry nahi).
import * as THREE from "three";
import { cityMaterial, withAO } from "./materials";

export interface Placement {
  x: number;
  z: number;
  /** three ka y-rotation (radian) */
  ry: number;
  s?: number;
  /** Plaster jaise hisson ka halka sa rang farq (0..n) */
  tint?: number;
  y?: number;
  /** Har copy ka apna rang (gaariyan) */
  color?: THREE.Color;
}

interface Part {
  mesh: THREE.InstancedMesh;
  tinted: boolean;
  /** Is hisse par copy ka apna rang (it.color) lagta hai, baqi par halka TINT */
  own: boolean;
}

const TINTS = ["#ffffff", "#f3ece0", "#e9e4dc", "#f6efe6", "#ece2d2", "#e3ded6"].map((c) => new THREE.Color(c));

/** Compressed (quantized) attributes ko float me: warna matrix lagate waqt values kat jati hain */
export function toFloat(g: THREE.BufferGeometry) {
  for (const [name, a] of Object.entries(g.attributes) as [string, THREE.BufferAttribute][]) {
    if (!a.normalized && a.array instanceof Float32Array && !(a as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) continue;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
    g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  return g;
}

function partsOf(src: THREE.Object3D, max: number, ao: string | null, cast: boolean, aoIntensity: number): Part[] {
  const out: Part[] = [];
  src.updateMatrixWorld(true);
  src.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = toFloat(m.geometry.clone());
    g.applyMatrix4(m.matrixWorld);
    let mat = cityMaterial(m.material as THREE.Material);
    if (ao && g.getAttribute("uv1")) mat = withAO(mat, ao, aoIntensity);
    const im = new THREE.InstancedMesh(g, mat, max);
    im.count = 0;
    im.frustumCulled = false;
    im.castShadow = cast;
    im.receiveShadow = true;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const tinted = /^(plaster|lo-|carpaint|signboard)/.test(mat.name);
    const own = /^(carpaint|signboard)/.test(mat.name);
    if (tinted) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
    out.push({ mesh: im, tinted, own });
  });
  return out;
}

export class LodSet {
  group = new THREE.Group();
  private hi: Part[];
  private lo: Part[];
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private v = new THREE.Vector3();
  private sc = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);
  constructor(
    public name: string,
    hiSrc: THREE.Object3D,
    loSrc: THREE.Object3D | null,
    public items: Placement[],
    opts: { aoHi?: string; aoLo?: string; castHi?: boolean; castLo?: boolean; aoIntensity?: number } = {},
  ) {
    const n = items.length;
    this.hi = partsOf(hiSrc, n, opts.aoHi ?? null, opts.castHi ?? true, opts.aoIntensity ?? 1);
    this.lo = loSrc ? partsOf(loSrc, n, opts.aoLo ?? null, opts.castLo ?? false, opts.aoIntensity ?? 1) : [];
    for (const p of [...this.hi, ...this.lo]) this.group.add(p.mesh);
    this.group.name = name;
  }
  /** near: is fasle tak hi, far: is se aage kuch nahi */
  update(cam: THREE.Vector3, near: number, far = Infinity) {
    let nh = 0, nl = 0;
    const near2 = near * near, far2 = far * far;
    for (const it of this.items) {
      const dx = it.x - cam.x, dz = it.z - cam.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > far2) continue;
      const useHi = d2 < near2 || this.lo.length === 0;
      this.q.setFromAxisAngle(this.up, it.ry);
      const s = it.s ?? 1;
      this.m.compose(this.v.set(it.x, it.y ?? 0, it.z), this.q, this.sc.set(s, s, s));
      const parts = useHi ? this.hi : this.lo;
      const idx = useHi ? nh++ : nl++;
      for (const p of parts) {
        p.mesh.setMatrixAt(idx, this.m);
        if (p.tinted && p.mesh.instanceColor) {
          const c = p.own && it.color ? it.color : TINTS[(it.tint ?? 0) % TINTS.length];
          p.mesh.instanceColor.setXYZ(idx, c.r, c.g, c.b);
        }
      }
    }
    for (const p of this.hi) {
      p.mesh.count = nh;
      p.mesh.instanceMatrix.needsUpdate = true;
      if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true;
    }
    for (const p of this.lo) {
      p.mesh.count = nl;
      p.mesh.instanceMatrix.needsUpdate = true;
      if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true;
    }
    return { hi: nh, lo: nl };
  }
  dispose() {
    for (const p of [...this.hi, ...this.lo]) {
      p.mesh.geometry.dispose();
      p.mesh.dispose();
    }
  }
}