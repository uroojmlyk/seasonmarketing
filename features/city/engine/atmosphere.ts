// FILE PATH: features/city/engine/atmosphere.ts   (NEW)
//
// Hawa ka asar (aerial perspective): har material me oonchai wali dhund. Zameen ke paas ghani, oopar patli,
// aur suraj ki taraf garam rang (jaise asal golden hour me). three.js ke fog chunks badal kar sab
// materials par ek sath lagti hai (koi alag pass nahi, is liye sasti).
import * as THREE from "three";

export interface AtmosphereUniforms {
  fogColor: { value: THREE.Color };
  fogSunColor: { value: THREE.Color };
  fogSunDir: { value: THREE.Vector3 };
  fogDensity: { value: number };
  fogHeight: { value: number };
}

export const ATMOS: AtmosphereUniforms = {
  fogColor: { value: new THREE.Color(1, 1, 1) },
  fogSunColor: { value: new THREE.Color(1, 1, 1) },
  fogSunDir: { value: new THREE.Vector3(0, 1, 0) },
  fogDensity: { value: 0.0006 },
  fogHeight: { value: 140 },
};

let installed = false;
/** Ek dafa: three ke fog chunks badlo. Har material jis par fog: true ho (default) isse istemal karega. */
export function installAtmosphere() {
  if (installed) return;
  installed = true;
  THREE.ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogWorld;
#endif`;
  THREE.ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  vFogWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
  #ifdef USE_INSTANCING
    vFogWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
  #endif
#endif`;
  THREE.ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogWorld;
  uniform vec3 fogColor;
  uniform vec3 atmSunColor;
  uniform vec3 atmSunDir;
  uniform float atmDensity;
  uniform float atmHeight;
#endif`;
  THREE.ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  {
    vec3 ray = vFogWorld - cameraPosition;
    float dist = length(ray);
    vec3 rd = ray / max(dist, 1e-3);
    // Oonchai ke sath ghatti dhund ka analytic integral
    float h0 = max(cameraPosition.y, 0.0);
    float k = 1.0 / atmHeight;
    float dy = rd.y * dist;
    float od = abs(dy) > 0.01 ? atmDensity * exp(-h0 * k) * (1.0 - exp(-dy * k)) / (dy * k) * dist : atmDensity * exp(-h0 * k) * dist;
    float f = 1.0 - exp(-max(od, 0.0));
    float sunAmt = pow(max(dot(rd, atmSunDir), 0.0), 8.0) * 0.8;
    vec3 fc = mix(fogColor, atmSunColor, sunAmt);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, f);
  }
#endif`;
  // Uniforms har shader me (sirf jahan USE_FOG ho wahan istemal)
  for (const k of Object.keys(THREE.ShaderLib) as (keyof typeof THREE.ShaderLib)[]) {
    const sh = THREE.ShaderLib[k];
    if (!sh.uniforms.fogColor) continue;
    Object.assign(sh.uniforms, {
      atmSunColor: ATMOS.fogSunColor,
      atmSunDir: ATMOS.fogSunDir,
      atmDensity: ATMOS.fogDensity,
      atmHeight: ATMOS.fogHeight,
    });
  }
}

/** scene.fog lagana zaroori hai (warna USE_FOG nahi banta). Rang ATMOS se. */
export function applyFog(scene: THREE.Scene) {
  const fog = new THREE.Fog(ATMOS.fogColor.value.clone(), 1, 2);
  scene.fog = fog;
  return fog;
}