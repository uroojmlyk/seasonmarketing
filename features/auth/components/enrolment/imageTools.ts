// FILE PATH: features/auth/components/enrolment/imageTools.ts   (REPLACE)
// Browser me hi tasveer ka kaam (server par kuch nahi jata jab tak user "Create account" na dabaye):
// 1) passportPhoto(): HD passport photo (35 x 45, 600 x 771 px):
//    - chehra dhoondo (MediaPipe face detection), aankhein seedhi karo (tilt / pose theek),
//    - chehre ko beech me sahi size par rakho (poori resolution se, blur nahi),
//    - peeche blue background (MediaPipe selfie segmentation), halka sharpen.
//    Dono tools sirf zaroorat par CDN se load hote hain aur ek dafa cache ho jate hain.
// 2) compressImage(): CNIC photo chhoti karo (tez upload, draft me save ho sake).
// 3) readCnic(): CNIC front photo se Name, Father name, CNIC number parhna (Tesseract OCR, CDN se, npm install nahi).
// Koi step fail ho to form chalta rehta hai (user khud likh sakta hai).

/* eslint-disable @typescript-eslint/no-explicit-any */

const SELFIE_BASE =
  process.env.NEXT_PUBLIC_SELFIE_SEG_BASE || "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/";

/** Passport photo ka standard blue */
export const PASSPORT_BLUE = "#2b67c6";
export const PASSPORT_W = 600; // 35mm
export const PASSPORT_H = 771; // 45mm (HD)

const FACE_BASE =
  process.env.NEXT_PUBLIC_FACE_DET_BASE || "https://cdn.jsdelivr.net/npm/@mediapipe/face_detection@0.4.1646425229/";

export function fileToImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this image"));
    };
    img.src = url;
  });
}

export function dataUrlToFile(dataUrl: string, name: string): File {
  const [head, b64] = dataUrl.split(",");
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? "image/jpeg";
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], name, { type: mime });
}

/** Lambi side max px tak chhota karo, JPEG dataURL */
export async function compressImage(file: Blob, max = 1400, quality = 0.82): Promise<string> {
  const img = await fileToImage(file);
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  return c.toDataURL("image/jpeg", quality);
}

/* ---------------- Selfie segmentation (lazy) ---------------- */

let segPromise: Promise<any> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.crossOrigin = "anonymous";
    s.dataset.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the photo tool"));
    document.head.appendChild(s);
  });
}

async function getSegmenter(): Promise<any> {
  if (!segPromise) {
    segPromise = (async () => {
      await loadScript(`${SELFIE_BASE}selfie_segmentation.js`);
      const Ctor = (window as any).SelfieSegmentation;
      if (!Ctor) throw new Error("Photo tool not available");
      const seg = new Ctor({ locateFile: (f: string) => `${SELFIE_BASE}${f}` });
      seg.setOptions({ modelSelection: 0, selfieMode: false });
      await seg.initialize();
      return seg;
    })().catch((e) => {
      segPromise = null;
      throw e;
    });
  }
  return segPromise;
}

async function personMask(source: HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const seg = await getSegmenter();
  const result: any = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), 20000);
    seg.onResults((r: any) => {
      clearTimeout(t);
      resolve(r);
    });
    seg.send({ image: source }).catch(reject);
  });
  const m = document.createElement("canvas");
  m.width = source.width;
  m.height = source.height;
  m.getContext("2d")!.drawImage(result.segmentationMask, 0, 0, m.width, m.height);
  return m;
}

/* ---------------- Face detection (lazy) ---------------- */

let facePromise: Promise<any> | null = null;

async function getFaceDetector(): Promise<any> {
  if (!facePromise) {
    facePromise = (async () => {
      await loadScript(`${FACE_BASE}face_detection.js`);
      const Ctor = (window as any).FaceDetection;
      if (!Ctor) throw new Error("Face tool not available");
      const fd = new Ctor({ locateFile: (f: string) => `${FACE_BASE}${f}` });
      // "full" model door wale chehre bhi pakadta hai (poori body wali photo)
      fd.setOptions({ model: "full", minDetectionConfidence: 0.45 });
      await fd.initialize();
      return fd;
    })().catch((e) => {
      facePromise = null;
      throw e;
    });
  }
  return facePromise;
}

interface Face {
  x: number;
  y: number;
  w: number;
  h: number;
  /** image ke left wali aankh, right wali aankh (px) */
  e1: { x: number; y: number };
  e2: { x: number; y: number };
}

async function detectFace(c: HTMLCanvasElement): Promise<Face | null> {
  const fd = await getFaceDetector();
  const res: any = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), 20000);
    fd.onResults((r: any) => {
      clearTimeout(t);
      resolve(r);
    });
    fd.send({ image: c }).catch(reject);
  });
  const list: any[] = res?.detections ?? [];
  if (!list.length) return null;
  // Sab se bara chehra
  const best = list.reduce((a, b) => (b.boundingBox.width * b.boundingBox.height > a.boundingBox.width * a.boundingBox.height ? b : a));
  const bb = best.boundingBox;
  const lm = best.landmarks ?? [];
  const W = c.width;
  const H = c.height;
  const pts = [lm[0], lm[1]].filter(Boolean).map((p: any) => ({ x: p.x * W, y: p.y * H }));
  const box = { x: (bb.xCenter - bb.width / 2) * W, y: (bb.yCenter - bb.height / 2) * H, w: bb.width * W, h: bb.height * H };
  if (pts.length < 2) {
    const ey = box.y + box.h * 0.38;
    return { ...box, e1: { x: box.x + box.w * 0.32, y: ey }, e2: { x: box.x + box.w * 0.68, y: ey } };
  }
  const [a, b] = pts[0].x <= pts[1].x ? [pts[0], pts[1]] : [pts[1], pts[0]];
  return { ...box, e1: a, e2: b };
}

/** Halka sharpen (unsharp mask) taake photo crisp lage */
function sharpen(c: HTMLCanvasElement, amount = 0.45) {
  const ctx = c.getContext("2d")!;
  const { width: w, height: h } = c;
  const img = ctx.getImageData(0, 0, w, h);
  const src = img.data;
  const out = new Uint8ClampedArray(src);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) {
        const blur =
          (src[i - 4 + k] + src[i + 4 + k] + src[i - w * 4 + k] + src[i + w * 4 + k] + src[i + k] * 4) / 8;
        out[i + k] = src[i + k] + amount * (src[i + k] - blur);
      }
    }
  }
  img.data.set(out);
  ctx.putImageData(img, 0, 0);
}

export interface PassportResult {
  dataUrl: string;
  /** false = background nahi badla */
  blueApplied: boolean;
  /** chehra mila aur seedha kiya gaya */
  faceFound: boolean;
  /** photo door se / chhoti thi (thori soft lag sakti hai) */
  lowRes: boolean;
}

/**
 * Passport photo: chehra beech me, aankhein seedhi, sar ke upar thori jagah, 35:45, peeche blue.
 * `blue = false` par asli background (sirf crop + seedha).
 */
export async function passportPhoto(file: Blob, blue = true): Promise<PassportResult> {
  const img = await fileToImage(file);
  // HD kaam ke liye poori resolution (max 2400px)
  const fs = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
  const full = document.createElement("canvas");
  full.width = Math.round(img.naturalWidth * fs);
  full.height = Math.round(img.naturalHeight * fs);
  full.getContext("2d")!.drawImage(img, 0, 0, full.width, full.height);
  URL.revokeObjectURL(img.src);

  // Chehra dhoondne ke liye chhoti copy
  const ds = Math.min(1, 1024 / Math.max(full.width, full.height));
  const small = document.createElement("canvas");
  small.width = Math.round(full.width * ds);
  small.height = Math.round(full.height * ds);
  small.getContext("2d")!.drawImage(full, 0, 0, small.width, small.height);

  let face: Face | null = null;
  try {
    face = await detectFace(small);
  } catch {
    face = null;
  }

  const out = document.createElement("canvas");
  out.width = PASSPORT_W;
  out.height = PASSPORT_H;
  const o = out.getContext("2d")!;
  o.imageSmoothingQuality = "high";

  let lowRes = false;
  if (face) {
    // small -> full coordinates
    const k = 1 / ds;
    const e1 = { x: face.e1.x * k, y: face.e1.y * k };
    const e2 = { x: face.e2.x * k, y: face.e2.y * k };
    const faceH = face.h * k;
    const mid = { x: (e1.x + e2.x) / 2, y: (e1.y + e2.y) / 2 };
    let angle = Math.atan2(e2.y - e1.y, e2.x - e1.x);
    if (Math.abs(angle) > (30 * Math.PI) / 180) angle = 0; // bohat tircha ho to na ghumao
    // Sar (crown se chin) photo ki unchai ka ~52%, kandhe bhi aayen; aankhein upar se ~44% par
    const cropH = (faceH * 1.5) / 0.52;
    const scale = PASSPORT_H / cropH;
    lowRes = scale > 1.6;
    o.save();
    o.translate(PASSPORT_W / 2, PASSPORT_H * 0.44);
    o.rotate(-angle);
    o.scale(scale, scale);
    o.translate(-mid.x, -mid.y);
    o.drawImage(full, 0, 0);
    o.restore();
  } else {
    // Chehra nahi mila: beech se 35:45 crop
    const cw = Math.min(full.width, full.height * (35 / 45));
    const ch = cw * (45 / 35);
    o.drawImage(full, (full.width - cw) / 2, Math.max(0, (full.height - ch) / 3), cw, ch, 0, 0, PASSPORT_W, PASSPORT_H);
  }

  let blueApplied = false;
  const final = document.createElement("canvas");
  final.width = PASSPORT_W;
  final.height = PASSPORT_H;
  const f = final.getContext("2d")!;

  if (blue) {
    try {
      // Crop ke BAAD segmentation: insaan bara hota hai, kinare saaf aate hain
      const mask = await personMask(out);
      const person = document.createElement("canvas");
      person.width = PASSPORT_W;
      person.height = PASSPORT_H;
      const p = person.getContext("2d")!;
      p.drawImage(out, 0, 0);
      p.globalCompositeOperation = "destination-in";
      p.filter = "blur(1.2px)";
      p.drawImage(mask, 0, 0);
      p.filter = "none";
      f.fillStyle = PASSPORT_BLUE;
      f.fillRect(0, 0, PASSPORT_W, PASSPORT_H);
      f.drawImage(person, 0, 0);
      blueApplied = true;
    } catch {
      blueApplied = false;
    }
  }
  if (!blueApplied) {
    f.fillStyle = "#ffffff";
    f.fillRect(0, 0, PASSPORT_W, PASSPORT_H);
    f.drawImage(out, 0, 0);
  }
  sharpen(final, lowRes ? 0.6 : 0.35);
  return { dataUrl: final.toDataURL("image/jpeg", 0.92), blueApplied, faceFound: !!face, lowRes };
}

/* ---------------- CNIC OCR (lazy) ---------------- */

export interface CnicData {
  name?: string;
  fatherName?: string;
  cnic?: string;
}

const clean = (s: string) =>
  s
    .replace(/[^A-Za-z .'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const titleCase = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** OCR text se fields nikalo (Smart CNIC ka English hissa) */
export function parseCnicText(text: string): CnicData {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const out: CnicData = {};

  const digits = text.replace(/[Oo]/g, "0").match(/\d{5}\s?-?\s?\d{7}\s?-?\s?\d/);
  if (digits) {
    const d = digits[0].replace(/\D/g, "");
    if (d.length === 13) out.cnic = `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
  }

  const after = (re: RegExp) => {
    for (let i = 0; i < lines.length; i++) {
      if (re.test(lines[i])) {
        const sameLine = clean(lines[i].replace(re, ""));
        if (sameLine.length >= 3) return sameLine;
        for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) {
          const v = clean(lines[j]);
          if (v.length >= 3 && !/name|gender|country|identity|birth|issue|expiry/i.test(v)) return v;
        }
      }
    }
    return "";
  };

  const father = after(/\b(father|husband)\s*name\b[:\s]*/i);
  const name = after(/^(?!.*(father|husband)).*\bname\b[:\s]*/i);
  if (name) out.name = titleCase(name);
  if (father) out.fatherName = titleCase(father);
  return out;
}

// Tesseract (OCR) bhi CDN se: project me koi npm package install nahi karna padta
const OCR_BASE = process.env.NEXT_PUBLIC_OCR_BASE || "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist";

export async function readCnic(file: Blob): Promise<CnicData> {
  await loadScript(`${OCR_BASE}/tesseract.min.js`);
  const T = (window as any).Tesseract;
  if (!T?.createWorker) throw new Error("OCR not available");
  const opts: Record<string, string> = {};
  if (process.env.NEXT_PUBLIC_OCR_BASE) {
    opts.workerPath = `${OCR_BASE}/worker.min.js`;
    opts.corePath = `${OCR_BASE}/core`;
    opts.langPath = `${OCR_BASE}/lang`;
  }
  const worker = await T.createWorker("eng", 1, opts);
  try {
    const { data } = await worker.recognize(file);
    return parseCnicText(data.text);
  } finally {
    await worker.terminate();
  }
}