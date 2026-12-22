// FILE PATH: features/societies/components/JumpNav.tsx   (REPLACE)
// Sticky section nav (society page). Naya rang: night / marble.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export interface JumpItem {
  id: string;
  label: string;
}

/** Numbered jump links, scroll par sticky, active section highlight. */
export function JumpNav({
  items,
  toggle,
}: {
  items: JumpItem[];
  toggle?: { href: string; label: string };
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const targets = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);
    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-160px 0px -60% 0px", threshold: 0 }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [items]);

  return (
    <div className="sticky top-[76px] z-30 border-b border-night/10 bg-white/90 backdrop-blur-md sm:top-[92px]">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <nav aria-label="Page sections" className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none]">
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                active === item.id ? "bg-brand-500 text-white shadow-[0_6px_16px_-6px_rgba(255,106,0,0.8)]" : "text-night/60 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        {toggle && (
          <Link
            href={toggle.href}
            className="hidden shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-brand-50 md:inline-flex"
          >
            {toggle.label}
          </Link>
        )}
      </div>
    </div>
  );
}