// FILE PATH: features/societies/components/JumpNav.tsx   (NEW)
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
    <div className="sticky top-[76px] z-30 border-b border-neutral-200 bg-white/95 backdrop-blur sm:top-[92px]">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <nav aria-label="Page sections" className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none]">
          {items.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                active === item.id
                  ? "border-ink bg-ink text-white"
                  : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-ink"
              }`}
            >
              {i + 1}. {item.label}
            </a>
          ))}
        </nav>
        {toggle && (
          <Link
            href={toggle.href}
            className="hidden shrink-0 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100 md:inline-flex"
          >
            {toggle.label}
          </Link>
        )}
      </div>
    </div>
  );
}