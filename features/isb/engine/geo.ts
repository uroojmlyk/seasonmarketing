// FILE PATH: features/isb/engine/geo.ts   (NEW)
// Chhote geometry helpers: dabbe, patti (sarak), jorna. Har vertex: jagah, normal, rang, aur "k" (0 = saada, 1 = khirkiyan,
// 2 = khud roshan, 3 = neeche se flood light).
import * as THREE from "three";

export class Build {
  p: number[] = [];
  n: number[] = [];
  c: number[] = [];
  k: number[] = [];
  add(g: THREE.BufferGeometry, m: THREE.Matrix4 | null, color: string | THREE.Color, kind = 0) {
    const s = g.index ? g.toNonIndexed() : g.clone();
    if (m) s.applyMatrix4(m);
    if (!s.getAttribute("normal")) s.computeVertexNormals();
    const P = s.getAttribute("position"), N = s.getAttribute("normal"), col = new THREE.Color(color);
    for (let i = 0; i < P.count; i++) {
      this.p.push(P.getX(i), P.getY(i), P.getZ(i));
      this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      this.c.push(col.r, col.g, col.b);
      this.k.push(kind);
    }
    s.dispose();
    return this;
  }
  /** x, z = beech; y = neeche */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, kind = 0, ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    this.add(g, new THREE.Matrix4().makeRotationY(ry).setPosition(x, y + h / 2, z), color, kind);
    g.dispose();
    return this;
  }
  cyl(x: number, y: number, z: number, r0: number, r1: number, h: number, color: string, kind = 0, seg = 12) {
    const g = new THREE.CylinderGeometry(r1, r0, h, seg);
    this.add(g, new THREE.Matrix4().makeTranslation(x, y + h / 2, z), color, kind);
    g.dispose();
    return this;
  }
  tri(a: number[], b: number[], c: number[], color: string, kind = 0) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
    g.computeVertexNormals();
    return this.add(g, null, color, kind);
  }
  quad(a: number[], b: number[], c: number[], d: number[], color: string, kind = 0) {
    this.tri(a, b, c, color, kind);
    return this.tri(a, c, d, color, kind);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("aCol", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("aK", new THREE.Float32BufferAttribute(this.k, 1));
    g.computeBoundingSphere();
    return g;
  }
}

/** Har dafa ek jaisa "random" */
export function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}