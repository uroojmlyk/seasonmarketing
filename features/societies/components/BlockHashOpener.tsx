// FILE PATH: features/societies/components/BlockHashOpener.tsx   (REPLACE)
// "#legal", "#location" jaise link par click ho (ya URL me ho) to us ka band hissa khol kar wahan le jata hai.
// (#block-<id> links PlanFinder khud sambhalta hai.)
"use client";

import { useEffect } from "react";

export function BlockHashOpener() {
  useEffect(() => {
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id || id.startsWith("block-")) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    };
    // Same hash dobara click ho to hashchange nahi aata, is liye link clicks bhi suno
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]');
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