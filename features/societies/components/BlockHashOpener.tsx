// FILE PATH: features/societies/components/BlockHashOpener.tsx   (NEW)
// "#block-<id>" link par click ho (ya URL me ho) to us block ka band panel khol kar wahan le jata hai.
"use client";

import { useEffect } from "react";

export function BlockHashOpener() {
  useEffect(() => {
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith("block-")) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    };
    // Same hash dobara click ho to hashchange nahi aata, is liye link clicks bhi suno
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#block-"]');
      if (a) setTimeout(openFromHash, 0);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}