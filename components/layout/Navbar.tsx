// FILE PATH: components/layout/Navbar.tsx   (REPLACE)
// Website ka menu.
// - Laptop: upar tairti hui kaali patti, bare menus (pehle jaise links).
// - Mobile / tablet: upar poori chaurai ki saada patti (logo, Post, Menu). Roz ke kaam neeche wali patti
//   me hain (MobileTabBar): ek tap me Buy, Rent, Map, Agents.
// - Mobile ka menu poori screen par: 8 bare buttons (tasveeri nishan ke sath), neeche baaki sab links.
// - Tez: menu ke links tab bante hain jab pehli dafa khule, aur prefetch band hai. Pehle band menu ke
//   darjano links page khulte hi server se apne pages mangwate the.
// Logo ek line me hai (SEASON MARKETING dono barabar bare). Unchai: mobile 56px, laptop 80px (upar ki jagah samet).
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import BrandLogo from "@/components/ui/BrandLogo";
import AgentsMegaMenu, { AgentsMobileMenu } from "@/components/layout/AgentsMegaMenu";
import { getActiveCities, getSocietiesByCity } from "@/lib/constants/societies/registry";
import {
  faBars, faXmark, faPlus, faChevronDown, faArrowRight,
  faMapLocationDot, faKey, faUserTie, faHouse, faStore, faBuilding, faCity, faDrawPolygon
} from "@fortawesome/free-solid-svg-icons";

interface MenuLink { label: string; href: string }
interface MenuColumn { title: string; links: MenuLink[] }
interface Menu {
  label: string;
  match: string[];
  columns: MenuColumn[];
  cta: { text: string; label: string; href: string };
}

const MAX_PER_COLUMN = 12;

const SOCIETY_COLUMNS: MenuColumn[] = getActiveCities().flatMap((city) => {
  const sorted = [...getSocietiesByCity(city.slug)].sort((a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );

  if (sorted.length <= MAX_PER_COLUMN) {
    return [
      {
        title: city.label,
        links: [
          { label: `All societies in ${city.label}`, href: `/societies?city=${city.slug}` },
          ...sorted.map((s) => ({ label: s.name, href: `/societies/${s.slug}` })),
        ],
      },
    ];
  }

  const midIndex = Math.ceil(sorted.length / 2);
  const firstHalf = sorted.slice(0, midIndex);
  const secondHalf = sorted.slice(midIndex);

  const firstLetter = firstHalf[0].name[0].toUpperCase();
  const midLetter = secondHalf[0].name[0].toUpperCase();
  const lastLetter = secondHalf[secondHalf.length - 1].name[0].toUpperCase();

  return [
    {
      title: `${city.label} (${firstLetter}–${firstHalf[firstHalf.length - 1].name[0].toUpperCase()})`,
      links: [
        { label: `All societies in ${city.label}`, href: `/societies?city=${city.slug}` },
        ...firstHalf.map((s) => ({ label: s.name, href: `/societies/${s.slug}` })),
      ],
    },
    {
      title: `${city.label} (${midLetter}–${lastLetter})`,
      links: secondHalf.map((s) => ({ label: s.name, href: `/societies/${s.slug}` })),
    },
  ];
});

const MENU_DATA: Record<string, Menu> = {
  buy: {
    label: "Buy",
    match: ["/buy"],
    columns: [
      { title: "Category", links: [ { label: "Homes", href: "/properties?intent=buy&category=homes" }, { label: "Plots", href: "/properties?intent=buy&category=plots" }, { label: "Commercial", href: "/properties?intent=buy&category=commercial" } ] },
      { title: "All Homes", links: [ { label: "House", href: "/properties?intent=buy&type=house" }, { label: "Flat", href: "/properties?intent=buy&type=flat" }, { label: "Upper Portion", href: "/properties?intent=buy&type=upper-portion" }, { label: "Lower Portion", href: "/properties?intent=buy&type=lower-portion" }, { label: "Farm House", href: "/properties?intent=buy&type=farm-house" }, { label: "Penthouse", href: "/properties?intent=buy&type=penthouse" }, { label: "Room", href: "/properties?intent=buy&type=room" } ] },
      { title: "Popular Cities", links: [ { label: "Lahore", href: "/properties?city=lahore" }, { label: "Karachi", href: "/properties?city=karachi" }, { label: "Islamabad", href: "/properties?city=islamabad" }, { label: "Peshawar", href: "/properties?city=peshawar" }, { label: "Quetta", href: "/properties?city=quetta" } ] },
      { title: "Ways to Search", links: [ { label: "Map Search", href: "/map-search" }, { label: "Plot Finder", href: "/properties?type=plot" }, { label: "Saved Properties", href: "/dashboard/saved-properties" }, { label: "Find an Agent", href: "/agents" } ] },
    ],
    cta: { text: "Prefer to explore visually?", label: "Search on map", href: "/map-search" },
  },
  rent: {
    label: "Rent",
    match: ["/rent"],
    columns: [
      { title: "Category", links: [ { label: "Homes", href: "/properties?intent=rent&category=homes" }, { label: "Plots", href: "/properties?intent=rent&category=plots" }, { label: "Commercial", href: "/properties?intent=rent&category=commercial" } ] },
      { title: "All Homes", links: [ { label: "House", href: "/properties?intent=rent&type=house" }, { label: "Flat", href: "/properties?intent=rent&type=flat" }, { label: "Upper Portion", href: "/properties?intent=rent&type=upper-portion" }, { label: "Lower Portion", href: "/properties?intent=rent&type=lower-portion" }, { label: "Farm House", href: "/properties?intent=rent&type=farm-house" } ] },
      { title: "Popular Cities", links: [ { label: "Lahore", href: "/properties?city=lahore&intent=rent" }, { label: "Karachi", href: "/properties?city=karachi&intent=rent" }, { label: "Islamabad", href: "/properties?city=islamabad&intent=rent" }, { label: "Peshawar", href: "/properties?city=peshawar&intent=rent" }, { label: "Quetta", href: "/properties?city=quetta&intent=rent" } ] },
      { title: "Ways to Search", links: [ { label: "Map Search", href: "/map-search?intent=rent" }, { label: "Find an Agent", href: "/agents" } ] },
    ],
    cta: { text: "See rentals on the map", label: "Rent on map", href: "/map-search?intent=rent" },
  },
  projects: {
    label: "Projects",
    match: ["/projects"],
    columns: [
      { title: "Browse", links: [ { label: "High-Rise Projects in 3D", href: "/projects" }, { label: "All Projects", href: "/properties?intent=project" }, { label: "Developments", href: "/properties?intent=project&type=dev" }, { label: "Marketed Projects", href: "/properties?intent=project&type=marketed" } ] },
      { title: "By City", links: [ { label: "Lahore", href: "/properties?city=lahore&intent=project" }, { label: "Karachi", href: "/properties?city=karachi&intent=project" }, { label: "Islamabad", href: "/properties?city=islamabad&intent=project" }, { label: "Peshawar", href: "/properties?city=peshawar&intent=project" }, { label: "Quetta", href: "/properties?city=quetta&intent=project" } ] },
      { title: "By Property Type", links: [ { label: "Apartments", href: "/properties?intent=project&type=apartment" }, { label: "Shops", href: "/properties?intent=project&type=shop" }, { label: "Offices", href: "/properties?intent=project&type=office" }, { label: "Commercial", href: "/properties?intent=project&type=commercial" } ] },
      { title: "By Budget", links: [ { label: "Under 1 Crore", href: "/properties?intent=project&maxPrice=10000000" }, { label: "Under 5 Crore", href: "/properties?intent=project&maxPrice=50000000" }, { label: "Under 10 Crore", href: "/properties?intent=project&maxPrice=100000000" }, { label: "Under 20 Crore", href: "/properties?intent=project&maxPrice=200000000" } ] },
    ],
    cta: { text: "Not sure where to start?", label: "Browse all listings", href: "/properties" },
  },
  societies: {
    label: "Societies",
    match: ["/societies"],
    columns: SOCIETY_COLUMNS,
    cta: { text: "Compare payment plans, NOC status and maps", label: "See all societies", href: "/societies" },
  },
  agents: {
    label: "Agents",
    match: ["/agents", "/agencies", "/advertise"],
    // Apna 5 hisson wala menu: AgentsMegaMenu (desktop) aur AgentsMobileMenu (mobile)
    columns: [],
    cta: { text: "Are you an agent, agency or builder? Registration is free.", label: "Create your profile", href: "/register" },
  },
  more: {
    label: "More",
    match: ["/about", "/help", "/contact", "/legal"],
    columns: [
      { title: "Help & Support", links: [ { label: "Contact Us", href: "/contact" }, { label: "About Us", href: "/about" }, { label: "Help Center", href: "/help" } ] },
      { title: "Legal", links: [ { label: "Privacy Policy", href: "/legal/privacy" }, { label: "Terms of Service", href: "/legal/terms" }, { label: "Cookie Policy", href: "/legal/cookies" }, { label: "Listing Rules", href: "/legal/listing-rules" } ] },
    ],
    cta: { text: "Need help right away?", label: "Contact support", href: "/contact" },
  },
};

const MENU_KEYS = Object.keys(MENU_DATA);

/** Mobile menu ke bare buttons: seedha page, koi doosra qadam nahi */
const MAIN_LINKS = [
  { label: "Buy a home", href: "/properties?intent=buy&category=homes", icon: faHouse },
  { label: "Rent a home", href: "/properties?intent=rent&category=homes", icon: faKey },
  { label: "Plots", href: "/properties?intent=buy&category=plots", icon: faDrawPolygon },
  { label: "Shops, offices", href: "/properties?intent=buy&category=commercial", icon: faStore },
  { label: "New projects", href: "/projects", icon: faBuilding },
  { label: "Societies", href: "/societies", icon: faCity },
  { label: "Find an agent", href: "/agents", icon: faUserTie },
  { label: "Map", href: "/map-search", icon: faMapLocationDot },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [shownMenu, setShownMenu] = useState("buy");
  const [scrolled, setScrolled] = useState(false);
  // Menu ke links pehli dafa khulne par bante hain, phir maujood rehte hain
  const [deskReady, setDeskReady] = useState(false);
  const [mobileReady, setMobileReady] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = useCallback((key: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDeskReady(true);
    setShownMenu(key);
    setActiveMenu(key);
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      // Dropdown (select) khula ho to mouse us ki list par hota hai, menu band na karo
      const el = document.activeElement;
      if (el instanceof HTMLSelectElement && navRef.current?.contains(el)) return;
      setActiveMenu(null);
    }, 180);
  }, []);

  useEffect(() => {
    setActiveMenu(null);
    setIsMobileOpen(false);
    setMobileSection(null);
  }, [pathname]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setIsMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => { if (mq.matches) setIsMobileOpen(false); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const canHover = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover)").matches;

  const isActivePath = (m: Menu) =>
    m.match.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const menuOpen = activeMenu !== null;
  const menu = MENU_DATA[shownMenu];

  const gridClass =
    menu.columns.length >= 4
      ? "grid-cols-4"
      : menu.columns.length === 3
      ? "grid-cols-3"
      : menu.columns.length === 2
      ? "grid-cols-2"
      : "grid-cols-1";

  const isHome = pathname === "/";
  // Navbar hamesha transparent black + white text.
  // onHero = home hero ke upar (halka black); scroll / baqi pages par thora gehra black taake text saaf parha jaye.
  const onHero = isHome && !scrolled && !menuOpen && !isMobileOpen;
  const light = true;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 lg:px-4 lg:pt-3">
        <div
          ref={navRef}
          onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
          onMouseLeave={() => canHover() && scheduleClose()}
          className={`pointer-events-auto relative mx-auto max-w-7xl px-4 transition-[background-color,box-shadow] duration-200 max-lg:max-w-none max-lg:bg-ink sm:px-6 lg:rounded-2xl lg:px-5 ${
            onHero
              ? "lg:bg-black/45 lg:ring-1 lg:ring-white/10 lg:backdrop-blur-md"
              : "lg:bg-[#0a0a0a]/95 lg:shadow-[0_14px_40px_-18px_rgba(0,0,0,0.55)] lg:ring-1 lg:ring-white/10"
          }`}
        >
          <div className="flex h-14 items-center justify-between gap-3 lg:h-[68px] lg:gap-4">
            {/* Logo */}
            <Link href="/" aria-label="Season Marketing home" className="flex shrink-0 items-center">
              <BrandLogo variant="line" className={`h-[25px] shrink-0 lg:h-7 xl:h-[34px] ${light ? "text-white" : "text-ink"}`} />
            </Link>

            {/* Desktop nav */}
            <nav aria-label="Main" className="hidden items-center gap-0 lg:flex xl:gap-0.5">
              {MENU_KEYS.map((key) => {
                const m = MENU_DATA[key];
                const open = activeMenu === key;
                const current = isActivePath(m);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="true"
                    onClick={() => (open ? setActiveMenu(null) : openMenu(key))}
                    onMouseEnter={() => canHover() && openMenu(key)}
                    className={`relative flex h-10 items-center whitespace-nowrap rounded-lg px-2.5 text-[14px] font-semibold transition-colors duration-200 xl:px-4 xl:text-[15px] ${
                      light
                        ? open
                          ? "bg-white/15 text-white"
                          : "text-white hover:bg-white/10"
                        : open
                          ? "bg-neutral-100 text-ink"
                          : current
                            ? "text-ink"
                            : "text-neutral-700 hover:bg-neutral-100 hover:text-ink"
                    }`}
                  >
                    {m.label}
                    {current && !open && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0.5 xl:inset-x-4 h-0.5 rounded-full bg-brand-500" />}
                  </button>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="hidden items-center gap-1.5 lg:flex xl:gap-2">
              <Link
                href="/sign-in"
                className={`inline-flex h-10 items-center whitespace-nowrap rounded-lg px-2.5 text-[14px] font-semibold transition-colors xl:px-4 xl:text-[15px] ${light ? "text-white hover:bg-white/10" : "text-ink hover:bg-neutral-100"}`}
              >
                Sign in
              </Link>
              <Link
                href="/dashboard/listings/new"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-brand-500 px-4 text-[14px] font-bold text-white transition-colors hover:bg-brand-600 xl:px-5 xl:text-[15px]"
              >
                <FontAwesomeIcon icon={faPlus} className="!h-3" />
                Post property
              </Link>
            </div>

            {/* Mobile: Post + Menu */}
            <div className="flex items-center gap-1 lg:hidden">
              <Link href="/dashboard/listings/new" prefetch={false} className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-[13.5px] font-bold text-white">
                <FontAwesomeIcon icon={faPlus} className="!h-3" />
                Post
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileReady(true);
                  setIsMobileOpen(true);
                }}
                aria-label="Open menu"
                aria-expanded={isMobileOpen}
                className="-mr-2.5 flex h-11 w-11 items-center justify-center text-white"
              >
                <FontAwesomeIcon icon={faBars} className="!h-5" />
              </button>
            </div>
          </div>

          {/* Desktop mega menu */}
          <div
            aria-hidden={!menuOpen}
            className={`absolute inset-x-0 top-full mt-2 hidden transition-all duration-200 ease-out lg:block ${
              menuOpen ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0"
            }`}
          >
            <div className="overflow-hidden rounded-2xl bg-ink shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] ring-1 ring-white/10 backdrop-blur-xl">
              <div className="max-h-[calc(100svh/var(--z,1)-190px)] overflow-y-auto overscroll-contain p-8">
                {!deskReady ? null : shownMenu === "agents" ? (
                  <AgentsMegaMenu open={menuOpen} onNavigate={() => setActiveMenu(null)} />
                ) : (
                <div className={`grid gap-x-8 gap-y-8 ${gridClass}`}>
                  {menu.columns.map((col) => (
                    <div key={col.title}>
                      <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-brand-400">{col.title}</h4>
                      <ul className="space-y-0.5">
                        {col.links.map((link, idx) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              prefetch={false}
                              tabIndex={menuOpen ? 0 : -1}
                              onClick={() => setActiveMenu(null)}
                              className={`group -mx-2 flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[14px] transition-colors hover:bg-white/10 ${
                                idx === 0 ? "font-semibold text-white" : "font-medium text-white/75 hover:text-white"
                              }`}
                            >
                              <span className="truncate">{link.label}</span>
                              <FontAwesomeIcon icon={faArrowRight} className="!h-2.5 shrink-0 text-brand-500 opacity-0 transition-opacity group-hover:opacity-100" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-white/[0.04] px-8 py-4">
                <p className="text-sm text-white/70">{menu.cta.text}</p>
                <Link
                  href={menu.cta.href}
                  prefetch={false}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => setActiveMenu(null)}
                  className="group inline-flex h-10 items-center gap-2 rounded-full bg-brand-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
                >
                  {menu.cta.label}
                  <FontAwesomeIcon icon={faArrowRight} className="!h-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu: poori screen */}
      <div
        role="dialog"
        aria-label="Menu"
        inert={!isMobileOpen}
        className={`fixed inset-0 z-[120] flex flex-col bg-white transition-[opacity,visibility] duration-150 lg:hidden ${isMobileOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between bg-ink px-4 text-white sm:px-6">
          <Link href="/" onClick={() => setIsMobileOpen(false)} aria-label="Season Marketing home">
            <BrandLogo variant="line" className="h-[25px]" />
          </Link>
          <button type="button" onClick={() => setIsMobileOpen(false)} aria-label="Close menu" className="-mr-2.5 flex h-11 w-11 items-center justify-center">
            <FontAwesomeIcon icon={faXmark} className="!h-6" />
          </button>
        </div>

        {mobileReady && (
          <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-5 sm:px-6">
            <div className="grid grid-cols-2 gap-2.5">
              {MAIN_LINKS.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  prefetch={false}
                  onClick={() => setIsMobileOpen(false)}
                  className="flex min-h-[60px] items-center gap-3 rounded-xl border border-neutral-200 px-3.5 text-[15px] font-bold leading-tight text-ink active:border-brand-500 active:bg-brand-50"
                >
                  <FontAwesomeIcon icon={q.icon} className="!h-5 w-6 shrink-0 text-brand-500" />
                  {q.label}
                </Link>
              ))}
            </div>

            <p className="mb-1 mt-7 text-[17px] font-bold text-ink">All links</p>
            {MENU_KEYS.map((key) => {
              const m = MENU_DATA[key];
              const open = mobileSection === key;
              return (
                <div key={key} className="border-b border-neutral-200">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setMobileSection(open ? null : key)}
                    className="flex min-h-[52px] w-full items-center justify-between text-[16px] font-semibold text-ink"
                  >
                    {m.label}
                    <FontAwesomeIcon icon={faChevronDown} className={`!h-3 text-neutral-500 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <div className="pb-5 pt-1">
                      {key === "agents" && <AgentsMobileMenu open onNavigate={() => setIsMobileOpen(false)} />}
                      {m.columns.map((col) => (
                        <div key={col.title} className="mb-4 last:mb-0">
                          <p className="mb-1 text-[14px] font-bold text-brand-700">{col.title}</p>
                          <div className="grid grid-cols-2 gap-x-4">
                            {col.links.map((link) => (
                              <Link
                                key={link.label}
                                href={link.href}
                                prefetch={false}
                                onClick={() => setIsMobileOpen(false)}
                                className="flex min-h-[44px] items-center text-[15px] font-medium leading-snug text-neutral-800"
                              >
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-neutral-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <Link href="/sign-in" prefetch={false} onClick={() => setIsMobileOpen(false)} className="flex h-12 items-center justify-center rounded-lg border border-neutral-300 text-[15px] font-bold text-ink">
            Sign in
          </Link>
          <Link href="/dashboard/listings/new" prefetch={false} onClick={() => setIsMobileOpen(false)} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 text-[15px] font-bold text-white">
            <FontAwesomeIcon icon={faPlus} className="!h-3" />
            Post property
          </Link>
        </div>
      </div>
    </>
  );
}