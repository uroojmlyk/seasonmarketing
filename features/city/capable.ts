// FILE PATH: features/city/capable.ts   (NEW)
// Kya yeh device 3D shehar chala sakta hai? Alag chhoti file, taake hero yeh pooch sake aur 3D ka bhaari
// code sirf tab download ho jab waqai chalana ho.
export function cityCapable() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "")) return false;
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return false;
  }
  return true;
}