// FILE PATH: components/layout/MobileTabBar.tsx   (REPLACE)
// Mobile / tablet ki neeche wali patti: roz ke 5 kaam hamesha anguthe ke neeche, ek tap me.
// Property ke page par nahi aati: wahan neeche Call / WhatsApp wali patti hai (MobileContactBar).
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faKey, faLocationDot, faTag, faUserTie } from "@fortawesome/free-solid-svg-icons";

export default function MobileTabBar() {
  const pathname = usePathname();
  const rent = useSearchParams().get("intent") === "rent";
  if (/^\/properties\/.+/.test(pathname)) return null;

  const list = pathname === "/properties";
  const tabs = [
    { label: "Home", href: "/", icon: faHouse, on: pathname === "/" },
    { label: "Buy", href: "/properties?intent=buy", icon: faTag, on: (list && !rent) || pathname === "/buy" },
    { label: "Rent", href: "/properties?intent=rent", icon: faKey, on: (list && rent) || pathname === "/rent" },
    { label: "Map", href: "/map-search", icon: faLocationDot, on: pathname === "/map-search" },
    { label: "Agents", href: "/agents", icon: faUserTie, on: pathname.startsWith("/agents") || pathname.startsWith("/agencies") },
  ];

  return (
    <>
      {/* Chat ka button patti ke upar */}
      <style>{`@media (max-width: 1023px){ body:has([data-tabs]) div.fixed.bottom-6.right-6{ bottom: calc(68px + env(safe-area-inset-bottom)); right: 1rem; } }`}</style>
      <nav data-tabs aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid h-[54px] max-w-2xl grid-cols-5">
          {tabs.map((t) => (
            <li key={t.label}>
              <Link
                href={t.href}
                prefetch={false}
                aria-current={t.on ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-bold ${t.on ? "text-brand-600" : "text-neutral-700"}`}
              >
                <FontAwesomeIcon icon={t.icon} className="!h-[18px]" />
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}