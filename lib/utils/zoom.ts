// FILE PATH: lib/utils/zoom.ts   (NEW)
// Bari screens (LED / TV / 2K / 4K) par poori website globals.css me "zoom" se bari hoti hai.
// Mouse / getBoundingClientRect screen ke asal pixels dete hain, CSS (top, left, px) zoom se pehle wale.
// Isliye JS se position lagate waqt is number se divide karein. Normal screens par ye 1 hai.

export function pageZoom(): number {
  if (typeof window === "undefined") return 1;
  const z = parseFloat(getComputedStyle(document.documentElement).zoom);
  return Number.isFinite(z) && z > 0 ? z : 1;
}