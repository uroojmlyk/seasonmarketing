// FILE PATH: features/home/components/InView.tsx   (NEW)
// Section ki animations ka switch. Andar jis cheez par "rv" class ho, wo screen par aate hi chalti hai
// (globals.css "HOME: section animations"). Ek hi observer, koi library nahi. Baad me aane wali cheezein
// (jaise For rent dabane par naye cards) bhi khud pakri jati hain.
"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).dataset.on = "1";
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -7% 0px", threshold: 0.05 }
    );
    const scan = () => root.querySelectorAll<HTMLElement>(".rv:not([data-on])").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}