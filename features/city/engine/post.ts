// FILE PATH: features/city/engine/post.ts   (REPLACE)
//
// Render ka aakhri hissa (ek hi full-screen pass, sasta):
// - Scene HDR (half float, MSAA) me banta hai, phir halka bloom (roshniyan, suraj ki chamak).
// - AgX tone mapping + sRGB, film jaisa halka color grade, vignette, bareek grain.
// - Asmaan: jahan kuch nahi bana (depth = 1) wahan pehle se tayar golden-hour asmaan (sky.webp) aur
//   suraj ki chamak. Asmaan tone mapping se nahi guzarta, is liye badal dhule hue nahi lagte.
import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

const FRAG = /* glsl */ `
#include <common>
uniform float uExposure;
// AgX (three.js wala hi formula, yahan apna taake renderer ke tone-mapping code se takraav na ho)
vec3 agxContrast(vec3 x) {
  vec3 x2 = x * x; vec3 x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 cityAgX(vec3 color) {
  const mat3 inMat = mat3(0.856627153315983, 0.137318972929847, 0.11189821299995,
                          0.0951212405381588, 0.761241990602591, 0.0767994186031903,
                          0.0482516061458583, 0.101439036467562, 0.811302368396859);
  const mat3 outMat = mat3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826,
                           -0.11060664309660323, 1.157823702216272, -0.11060664309660294,
                           -0.016493938717834573, -0.016493938717834257, 1.2519364065950405);
  const mat3 toRec2020 = mat3(0.6274, 0.0691, 0.0164, 0.3293, 0.9195, 0.0880, 0.0433, 0.0113, 0.8956);
  const mat3 fromRec2020 = mat3(1.6605, -0.1246, -0.0182, -0.5876, 1.1329, -0.1006, -0.0728, -0.0083, 1.1187);
  color *= uExposure;
  color = toRec2020 * color;
  color = inMat * color;
  color = max(color, 1e-10);
  color = log2(color);
  color = (color + 12.47393) / 16.5;
  color = clamp(color, 0.0, 1.0);
  color = agxContrast(color);
  color = outMat * color;
  color = pow(max(vec3(0.0), color), vec3(2.2));
  color = fromRec2020 * color;
  return clamp(color, 0.0, 1.0);
}
vec3 toSRGB(vec3 c) {
  return mix(c * 12.92, pow(c, vec3(0.41666)) * 1.055 - 0.055, step(0.0031308, c));
}
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform sampler2D tSky;
uniform mat4 uInvProj;
uniform mat4 uCamWorld;
uniform vec3 uSun;
uniform vec3 uSunGlow;    // suraj (din) ya chaand (raat) ki chamak ka rang
uniform float uSunDisk;   // tikiya kitni tez
uniform float uLens;      // scene ke upar halki chamak
uniform float uSkyRows;    // sky.webp me ufaq se neeche kitni rows (full image ke hisab se, 0..1)
uniform float uTime;
uniform vec2 uRes;
varying vec2 vUv;

vec3 skyAt(vec3 d) {
  float u = atan(d.z, d.x) / (2.0 * PI) + 0.5;
  float vFull = asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5;      // 0 neeche, 1 upar
  float row = (1.0 - vFull);                                  // upar se (full image ke hisse)
  float v = 1.0 - clamp(row / uSkyRows, 0.0, 0.999);
  return texture2D(tSky, vec2(u, v)).rgb;
}

void main() {
  float depth = texture2D(tDepth, vUv).r;
  vec3 col;
  vec4 ndc = vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 vp = uInvProj * ndc; vp /= vp.w;
  vec3 dir = normalize((uCamWorld * vec4(vp.xyz, 0.0)).xyz);
  float sunDot = max(dot(dir, uSun), 0.0);
  if (depth >= 0.99999) {
    col = skyAt(dir);
    // suraj: tez chamak + chaurha garam haala
    col += uSunGlow * (pow(sunDot, 900.0) * uSunDisk + pow(sunDot, 60.0) * 0.18);
  } else {
    vec3 hdr = texture2D(tScene, vUv).rgb;
    col = toSRGB(cityAgX(hdr));
    // suraj ki taraf halki chamak (lens), scene ke upar bhi
    col += uSunGlow * pow(sunDot, 60.0) * uLens;
  }
  // grade: thora contrast, saaye me halka teal, roshni me garam
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, col * vec3(0.95, 1.0, 1.04), (1.0 - l) * 0.35);
  col = mix(col, col * vec3(1.04, 1.0, 0.95), l * 0.35);
  col = (col - 0.5) * 1.05 + 0.5;
  // vignette
  vec2 q = vUv - 0.5; q.x *= uRes.x / uRes.y;
  col *= 1.0 - 0.28 * smoothstep(0.35, 1.05, length(q));
  // grain
  float g = fract(sin(dot(vUv * uRes + uTime * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col += g * 0.018;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export class CityPost {
  rt: THREE.WebGLRenderTarget;
  private quad: FullScreenQuad;
  private mat: THREE.ShaderMaterial;
  private bloom: UnrealBloomPass | null;
  constructor(private renderer: THREE.WebGLRenderer, sky: THREE.Texture, skyRows: number, msaa: number, bloom: boolean) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.rt = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: THREE.HalfFloatType,
      samples: msaa,
      depthTexture: new THREE.DepthTexture(size.x, size.y),
    });
    this.rt.depthTexture!.type = THREE.UnsignedIntType;
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: this.rt.texture },
        tDepth: { value: this.rt.depthTexture },
        tSky: { value: sky },
        uInvProj: { value: new THREE.Matrix4() },
        uCamWorld: { value: new THREE.Matrix4() },
        uSun: { value: new THREE.Vector3(0, 1, 0) },
        uSkyRows: { value: skyRows },
        uSunGlow: { value: new THREE.Color(1.0, 0.86, 0.62) },
        uSunDisk: { value: 1.6 },
        uLens: { value: 0.05 },
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(size.x, size.y) },
        uExposure: { value: 1 },
      },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.mat);
    this.bloom = bloom ? new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.22, 0.4, 2.6) : null;
  }
  setSize(w: number, h: number) {
    this.rt.setSize(w, h);
    this.mat.uniforms.uRes.value.set(w, h);
    this.bloom?.setSize(w, h);
  }
  /** Din / raat: asmaan ki tasveer, chamak ka rang, bloom */
  setLook(o: { sky: THREE.Texture; rows: number; glow: THREE.Color; disk: number; lens: number; bloomStrength: number; bloomThreshold: number }) {
    const u = this.mat.uniforms;
    u.tSky.value = o.sky;
    u.uSkyRows.value = o.rows;
    u.uSunGlow.value.copy(o.glow);
    u.uSunDisk.value = o.disk;
    u.uLens.value = o.lens;
    if (this.bloom) {
      this.bloom.strength = o.bloomStrength;
      this.bloom.threshold = o.bloomThreshold;
    }
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, sun: THREE.Vector3, exposure: number, t: number) {
    const r = this.renderer;
    r.setRenderTarget(this.rt);
    r.clear();
    r.render(scene, camera);
    if (this.bloom) this.bloom.render(r, this.rt, this.rt, 0, false);
    const u = this.mat.uniforms;
    u.uInvProj.value.copy(camera.projectionMatrixInverse);
    u.uCamWorld.value.copy(camera.matrixWorld);
    u.uSun.value.copy(sun);
    u.uTime.value = t;
    u.uExposure.value = exposure;
    r.setRenderTarget(null);
    this.quad.render(r);
  }
  dispose() {
    this.rt.depthTexture?.dispose();
    this.rt.dispose();
    this.mat.dispose();
    this.quad.dispose();
    this.bloom?.dispose();
  }
}