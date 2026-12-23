// FILE PATH: features/home/three/roomFlight.ts   (NEW)
//
// Hero ka asli 3D andar jana. Koi video nahi aur three.js bhi nahi (sirf chhota WebGL2), is liye halka hai.
// Tareeqa: apartment ka asal 3D dhancha (geo.bin) + raaste ki 11 jagahon se bani tasveerein. Har pixel par
// qareeb wali tasveerein us dhanche par "projector" ki tarah parti hain, is liye chalte waqt sofa, table aur
// deewarein asli gehrai ke sath hilti hain.

import { TOUR_DIR, TOUR_GEO, TOUR_KEYS, TOUR_VERTICAL } from "@/lib/constants/hero-tour";

export interface FlightView {
  /** Safar ka second */
  t: number;
  /** Mouse (-1 se 1): camera halka sa jhukta hai */
  leanX: number;
  leanY: number;
  /** Manzar kitna daayen ho (0 = beech, 0.3 = daayen, taake text ke peeche na aaye) */
  shift: number;
}

export interface RoomFlight {
  resize: () => void;
  /** Kamzor device: kam pixel (1 = poore, 0.5 = aadhe) */
  setQuality: (q: number) => void;
  render: (v: FlightView) => void;
  dispose: () => void;
}

const N = TOUR_KEYS.length;
const RAD = Math.PI / 180;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 a;
uniform mat4 uM; uniform vec3 uLo, uHi; uniform bool uSky; uniform vec4 uRay; uniform vec3 uCam; uniform vec2 uYaw;
out vec3 vP;
void main(){
  if(uSky){
    vec2 q = vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.);
    vec3 d = vec3(q.x*uRay.x+uRay.z, q.y*uRay.y+uRay.w, 1.);
    vP = uCam + 110.*vec3(d.x*uYaw.x + uYaw.y, d.y, d.x*uYaw.y - uYaw.x);
    gl_Position = vec4(q, .9999, 1.);
  } else {
    vP = mix(uLo, uHi, a);
    gl_Position = uM*vec4(vP,1.);
  }
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vP; out vec4 o;
uniform bool uSky; uniform float uSkyA;
uniform sampler2D uC0,uC1,uC2,uC3,uD0,uD1,uD2,uD3;
uniform vec3 uP[4]; uniform vec2 uU[4]; uniform float uW[4]; uniform vec2 uV;
vec4 best; vec4 rest;
void add(int i, sampler2D c, sampler2D z){
  vec3 d = vP-uP[i]; float r = length(d);
  float mid = .5*(uU[i].x+uU[i].y);
  float y = degrees(atan(d.x,-d.z)); y = mod(y-mid+180.,360.)-180.+mid;
  float u = (y-uU[i].x)/(uU[i].y-uU[i].x);
  float v = (uV.y-degrees(asin(clamp(d.y/r,-1.,1.))))/(uV.y-uV.x);
  vec2 e = smoothstep(vec2(0.),vec2(.04),vec2(min(u,1.-u),min(v,1.-v)));
  vec2 q = clamp(vec2(u,v),.002,.998);
  float s = texture(z,q).r; s = 2.*s*s;
  float inv = 1./r;
  float over = s-inv*1.02-.007;
  vec3 col = texture(c,q).rgb;
  float w = uW[i]*e.x*e.y*step(over,0.);
  best += vec4(col,1.)*w;
  rest += vec4(col,1.)*(uW[i]+.03)*(e.x*e.y+.002)*exp(-max(over,0.)*14.);
}
void main(){
  if(uSky && uSkyA<.01) discard;
  best = vec4(0.); rest = vec4(0.);
  add(0,uC0,uD0); add(1,uC1,uD1); add(2,uC2,uD2); add(3,uC3,uD3);
  vec4 s = best + rest*.004;
  float a = uSky?uSkyA:1.;
  vec3 c = s.rgb/s.a;
  // Bahar: hero ki sunehri dhoop jaisa rang
  c *= mix(vec3(1.02,.89,.75), vec3(1.), uSkyA);
  o = vec4(c*a, a);
}`;

/** geo.bin: gzip, delta, byte planes (fly se pehle ek dafa khulta hai) */
async function loadGeo(signal: AbortSignal) {
  const res = await fetch(`${TOUR_DIR}/geo.bin`, { signal });
  if (!res.ok || !res.body) throw new Error("tour geometry");
  const raw = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const { vertices: nv, triangles: nf } = TOUR_GEO;
  let at = 0;
  const read = (n: number) => {
    const out = new Uint16Array(n);
    let acc = 0;
    for (let i = 0; i < n; i++) {
      acc = (acc + raw[at + i] + (raw[at + n + i] << 8)) & 0xffff;
      out[i] = acc;
    }
    at += n * 2;
    return out;
  };
  const x = read(nv);
  const y = read(nv);
  const z = read(nv);
  // 4 khane: WebGL me 8 byte ki qatar tez chalti hai
  const pos = new Uint16Array(nv * 4);
  for (let i = 0; i < nv; i++) {
    pos[i * 4] = x[i];
    pos[i * 4 + 1] = y[i];
    pos[i * 4 + 2] = z[i];
  }
  return { pos, idx: read(nf * 3) };
}

/** Waqt ke hisab se naram raasta (har point se guzarta hai) */
function curve(t: number, i: number, val: (k: number) => number) {
  const T = (k: number) => TOUR_KEYS[k].t;
  const slope = (k: number) => {
    const a = Math.max(0, k - 1);
    const b = Math.min(N - 1, k + 1);
    return (val(b) - val(a)) / (T(b) - T(a));
  };
  const h = T(i + 1) - T(i);
  const f = (t - T(i)) / h;
  const f2 = f * f;
  const f3 = f2 * f;
  return (2 * f3 - 3 * f2 + 1) * val(i) + (f3 - 2 * f2 + f) * h * slope(i) + (-2 * f3 + 3 * f2) * val(i + 1) + (f3 - f2) * h * slope(i + 1);
}

export async function createRoomFlight(canvas: HTMLCanvasElement, small: boolean, signal: AbortSignal): Promise<RoomFlight> {
  if (typeof DecompressionStream === "undefined") throw new Error("old browser");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: !small, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");

  const img = async (name: string) => {
    const r = await fetch(`${TOUR_DIR}/${name}`, { signal });
    if (!r.ok) throw new Error(name);
    return createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  };
  const suffix = small ? "-m" : "";
  const [geo, ...pics] = await Promise.all([
    loadGeo(signal),
    ...TOUR_KEYS.flatMap((k) => [img(`${k.id}${suffix}.webp`), img(`${k.id}-d.png`)]),
  ]);
  if (signal.aborted) throw new Error("aborted");

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "shader");
  gl.useProgram(prog);
  const loc = (n: string) => gl.getUniformLocation(prog, n);
  const u = {
    M: loc("uM"), lo: loc("uLo"), hi: loc("uHi"), sky: loc("uSky"), skyA: loc("uSkyA"), ray: loc("uRay"), cam: loc("uCam"), yaw: loc("uYaw"),
    P: loc("uP"), U: loc("uU"), W: loc("uW"), V: loc("uV"),
  };
  for (let i = 0; i < 4; i++) {
    gl.uniform1i(loc(`uC${i}`), i);
    gl.uniform1i(loc(`uD${i}`), i + 4);
  }
  gl.uniform3fv(u.lo, TOUR_GEO.lo);
  gl.uniform3fv(u.hi, TOUR_GEO.hi);
  gl.uniform2f(u.V, TOUR_VERTICAL.min, TOUR_VERTICAL.max);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, geo.pos, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 8, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.idx, gl.STATIC_DRAW);

  // Har frame me ek tasveer GPU par (ek sath sab bhejne se page atakta)
  const tex: WebGLTexture[] = [];
  for (let i = 0; i < pics.length; i++) {
    if (signal.aborted) throw new Error("aborted");
    const depth = i % 2 === 1;
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, depth ? gl.R8 : gl.RGBA, depth ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, pics[i]);
    const f = depth ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    pics[i].close();
    tex.push(t);
    if (!depth) await new Promise((r) => setTimeout(r, 16));
  }

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  let quality = 1;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25) * quality;
    // Bohat bari screen par bhi 1920 se zyada pixel nahi (tasveeron ki had yahi hai)
    const w = Math.min(1920, Math.round(canvas.clientWidth * dpr));
    const h = Math.round((w * canvas.clientHeight) / Math.max(1, canvas.clientWidth));
    if (w && h && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w;
      canvas.height = h;
    }
  };
  resize();

  const P = new Float32Array(12);
  const U = new Float32Array(8);
  const W = new Float32Array(4);

  const render = ({ t, leanX, leanY, shift }: FlightView) => {
    const end = TOUR_KEYS[N - 1].t;
    const tt = Math.min(end - 0.001, Math.max(0, t));
    let i = 0;
    while (i < N - 2 && TOUR_KEYS[i + 1].t <= tt) i++;
    const f = (tt - TOUR_KEYS[i].t) / (TOUR_KEYS[i + 1].t - TOUR_KEYS[i].t);
    const s = f * f * (3 - 2 * f);

    const look = curve(tt, i, (k) => TOUR_KEYS[k].look) + leanX * 3 + Math.max(0, t - end) * 1.5;
    const cy = Math.cos(look * RAD);
    const sy = Math.sin(look * RAD);
    const lean = 0.1;
    const cam = [
      curve(tt, i, (k) => TOUR_KEYS[k].p[0]) + cy * leanX * lean,
      curve(tt, i, (k) => TOUR_KEYS[k].p[1]) - leanY * lean * 0.6,
      curve(tt, i, (k) => TOUR_KEYS[k].p[2]) + sy * leanX * lean,
    ];

    const asp = canvas.width / canvas.height;
    const ty = Math.tan((asp < 1.3 ? 29 : 26) * RAD);
    const tx = ty * asp;
    const near = 0.05;
    const far = 200;
    // Camera: daayen (cy,0,sy), upar (0,1,0), aage (sy,0,-cy). Halka sa neeche dekhna = manzar upar khiskana.
    const oy = -0.06;
    const A = 1 / tx;
    const B = 1 / ty;
    const C = (far + near) / (far - near);
    const D = (-2 * far * near) / (far - near);
    const dr = -(cy * cam[0] + sy * cam[2]);
    const df = -(sy * cam[0] - cy * cam[2]);
    // clip.x = A*right + shift*fwd,  clip.y = B*up + offY*fwd,  clip.z = C*fwd + D,  clip.w = fwd
    const offY = -oy * B;
    // prettier-ignore
    const M = new Float32Array([
      A * cy + shift * sy, offY * sy, C * sy, sy,
      0, B, 0, 0,
      A * sy - shift * cy, -offY * cy, -C * cy, -cy,
      A * dr + shift * df, -B * cam[1] + offY * df, C * df + D, df,
    ]);

    gl.useProgram(prog);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.M, false, M);
    gl.uniform3fv(u.cam, cam);
    gl.uniform2f(u.yaw, cy, sy);
    gl.uniform4f(u.ray, tx, ty, -shift * tx, oy);
    // Balcony se bahar ho to khali jagah shaffaf (peeche hero ka asmaan), andar khirki ka manzar
    gl.uniform1f(u.skyA, Math.min(1, Math.max(0, (12 - cam[2]) / 1.5)));

    for (let j = 0; j < 4; j++) {
      const k = Math.min(N - 1, Math.max(0, i - 1 + j));
      const K = TOUR_KEYS[k];
      P.set(K.p, j * 3);
      U[j * 2] = K.u0;
      U[j * 2 + 1] = K.u1;
      W[j] = j === 1 ? 1 - s : j === 2 ? s : 0;
      gl.activeTexture(gl.TEXTURE0 + j);
      gl.bindTexture(gl.TEXTURE_2D, tex[k * 2]);
      gl.activeTexture(gl.TEXTURE4 + j);
      gl.bindTexture(gl.TEXTURE_2D, tex[k * 2 + 1]);
    }
    gl.uniform3fv(u.P, P);
    gl.uniform2fv(u.U, U);
    gl.uniform1fv(u.W, W);

    gl.uniform1i(u.sky, 0);
    gl.drawElements(gl.TRIANGLES, geo.idx.length, gl.UNSIGNED_SHORT, 0);
    gl.uniform1i(u.sky, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    resize,
    setQuality: (q) => {
      quality = q;
      resize();
    },
    render,
    dispose: () => {
      tex.forEach((x) => gl.deleteTexture(x));
      gl.deleteProgram(prog);
      gl.deleteVertexArray(vao);
    },
  };
}