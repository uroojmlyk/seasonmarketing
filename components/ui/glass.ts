// FILE PATH: components/ui/glass.ts   (NEW)
// .glass ke sath: mouse ki jagah CSS ko batata hai taake roshni us ke neeche chale. React dobara render nahi hota.
import type { PointerEvent } from "react";

export function glassMove(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
  e.currentTarget.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
}