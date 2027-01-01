// FILE PATH: features/isb/engine/glsl.ts   (REPLACE)
//
// Raat aur din ka andaz (sab cheezon ka ek hi; `day` 0 = raat, 1 = din): neela asmaan, sarak ki peeli roshni jo neeche se upar chadhti hai, halki dhund.
// Bhari PBR materials aur saaye jaan boojh kar nahi: har device par tez, aur har kinara saaf (dhundla nahi).
import * as THREE from "three";

export const time = { value: 0 };
/** 0 = raat, 1 = din. Beech ki qeemat = subah hoti hui. */
export const day = { value: 0 };
/** Sheher ka "roshni ka naqsha": har lamp ka peela dhabba ek tasveer me jama. Zameen, sarak, deewar, darakht sab isi se roshan. */
export const lightMap: { value: THREE.Texture | null } = { value: null };
export const LM = { x: -2700, z: -1300, w: 4500, h: 3800 };

export const COMMON = /* glsl */ `
uniform float uTime, uDay;
uniform sampler2D uLM;
#define SUN normalize(vec3(-0.50, 0.66, 0.56))
float pool(vec2 p){ vec2 q = (p - vec2(-2700.0, -1300.0)) / vec2(4500.0, 3800.0); float v = texture2D(uLM, q).r; return (1.0 - uDay) * v * v * step(abs(q.x - 0.5), 0.5) * step(abs(q.y - 0.5), 0.5); }
/* din me imarat ka zameen par saaya */
float shade(vec2 p){ vec2 q = (p - vec2(-2700.0, -1300.0)) / vec2(4500.0, 3800.0); return uDay * min(1.0, texture2D(uLM, q).g * 1.25) * step(abs(q.x - 0.5), 0.5) * step(abs(q.y - 0.5), 0.5); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h31(vec3 p){ return h21(p.xy + p.z * 17.13); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
vec3 skyCol(vec3 d){
  float y = max(d.y, 0.0);
  vec3 c = mix(vec3(0.33, 0.150, 0.050), vec3(0.050, 0.055, 0.092), smoothstep(0.0, 0.13, y));
  c = mix(c, vec3(0.010, 0.025, 0.060), smoothstep(0.05, 0.34, y));
  c = mix(c, vec3(0.004, 0.008, 0.026), smoothstep(0.3, 1.0, y));
  if (uDay < 0.001) return c;
  vec3 e = mix(vec3(0.60, 0.68, 0.74), vec3(0.24, 0.42, 0.68), smoothstep(0.0, 0.26, y)); e = mix(e, vec3(0.075, 0.20, 0.47), smoothstep(0.16, 0.95, y));
  float s = max(dot(d, SUN), 0.0); e += vec3(1.0, 0.82, 0.55) * (pow(s, 9.0) * 0.16 + pow(s, 900.0) * 6.0);
  return mix(c, e, uDay);
}
vec3 haze(vec3 col, vec3 wp){
  vec3 v = wp - cameraPosition; float d = length(v);
  float f = 1.0 - exp(-max(d - 140.0, 0.0) * 0.00022 * exp(-cameraPosition.y * 0.0016) * exp(-max(min(wp.y, cameraPosition.y), 0.0) * 0.0022));
  return mix(col, skyCol(vec3(v.x, max(v.y, 0.0) + d * 0.045, v.z) / d) * mix(0.42, 0.92, uDay), clamp(f * mix(1.0, 0.95, uDay), 0.0, 0.78));
}
/* qareeb se zameen ka daana (paidal chalte waqt) */
float grit(vec3 p){ float k = 1.0 - smoothstep(6.0, 40.0, distance(p, cameraPosition)); return k <= 0.0 ? 1.0 : 1.0 + k * ((vn(p.xz * 19.0) - 0.5) * 0.26 + (vn(p.xz * 47.0) - 0.5) * 0.24); }
vec3 film(vec3 x){ x *= 1.12; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
vec4 outc(vec3 c, float a){ c = film(c); return vec4(mix(c*12.92, 1.055*pow(max(c, vec3(1e-5)), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)), a); }
/* deewar / patta: chaand (thanda), asmaan, aur neeche se sarak ki peeli roshni */
vec3 lit(vec3 alb, vec3 n, float h, float warm, vec2 xz){
  float m = max(dot(n, normalize(vec3(-0.45, 0.62, 0.55))), 0.0);
  vec3 L = vec3(0.048, 0.062, 0.112) * (0.6 + 0.4 * n.y) + vec3(0.075, 0.095, 0.155) * m;
  float p = pool(xz + n.xz * 5.0); L += vec3(1.0, 0.50, 0.14) * warm * (0.05 + 2.9 * p) * (n.y > 0.5 ? exp(-max(h, 0.0) * 0.5) * 0.9 : exp(-max(h, 0.0) * 0.13));
  if (uDay > 0.001) {
    float s = max(dot(n, SUN), 0.0), g = n.y > 0.6 && h < 1.2 ? shade(xz) : 0.0;
    vec3 D = vec3(0.34, 0.42, 0.56) * (0.62 + 0.38 * n.y) + vec3(0.30, 0.25, 0.18) * (1.0 - n.y) * 0.45 + vec3(1.75, 1.52, 1.18) * s * (1.0 - g);
    D *= n.y > 0.6 ? 1.0 : 0.68 + 0.32 * smoothstep(0.0, 4.0, h);
    L = mix(L, D * 0.74, uDay);
  }
  return alb * L;
}
`;

/** Shader material jisme time + common shamil */
export function sm(o: { vertex: string; fragment: string; uniforms?: Record<string, THREE.IUniform>; [k: string]: unknown }) {
  const { vertex, fragment, uniforms = {}, ...rest } = o;
  return new THREE.ShaderMaterial({ ...rest, uniforms: { ...uniforms, uTime: time, uDay: day, uLM: lightMap }, vertexShader: vertex, fragmentShader: COMMON + fragment });
}