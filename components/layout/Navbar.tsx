// FILE PATH: components/layout/Navbar.tsx   (REPLACE)
// Floating "glass" navbar (upar se thori jagah chhod kar, gol kinare, peeche ka page blur me nazar aata hai).
// - Home ke 3D hero ke upar: halka kala transparent shisha + white text.
// - Scroll karne par / baqi sab pages par: white transparent shisha + dark text (mega menu aur mobile menu bhi white).
// Navbar ka neeche wala kinara: mobile 68px, desktop 80px (pages ki top spacing isi hisab se).
// Menus, links aur mobile drawer ka logic pehle jaisa.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import LogoMark from "@/components/ui/LogoMark";
import { getActiveCities, getSocietiesByCity } from "@/lib/constants/societies/registry";
import {
  faBars, faXmark, faPlus, faChevronDown, faArrowRight,
  faMapLocationDot, faKey, faUserTie, faHouse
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
    label: "New Projects",
    match: [],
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
    columns: [
      { title: "Find an Agent", links: [ { label: "Agents in Lahore", href: "/agents?city=lahore" }, { label: "Agents in Karachi", href: "/agents?city=karachi" }, { label: "Agents in Islamabad", href: "/agents?city=islamabad" }, { label: "Agents in Peshawar", href: "/agents?city=peshawar" }, { label: "Agents in Quetta", href: "/agents?city=quetta" }, { label: "All Agents", href: "/agents" } ] },
      { title: "Agencies", links: [ { label: "Agencies for Houses", href: "/agencies?type=houses" }, { label: "Agencies for Residential Plots", href: "/agencies?type=plots" }, { label: "Agencies for Commercial", href: "/agencies?type=commercial" }, { label: "All Agencies", href: "/agencies" } ] },
      { title: "For Sellers", links: [ { label: "Go to Dashboard", href: "/dashboard" }, { label: "Advertise on Season Marketing", href: "/advertise" }, { label: "Post a Property", href: "/dashboard/listings/new" } ] },
    ],
    cta: { text: "Are you an agent or agency?", label: "Create your profile", href: "/register?role=agent" },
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

const QUICK_LINKS = [
  { label: "Buy", href: "/properties?intent=buy", icon: faHouse },
  { label: "Rent", href: "/properties?intent=rent", icon: faKey },
  { label: "Map", href: "/map-search", icon: faMapLocationDot },
  { label: "Agents", href: "/agents", icon: faUserTie },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [shownMenu, setShownMenu] = useState("buy");
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = useCallback((key: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setShownMenu(key);
    setActiveMenu(key);
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveMenu(null), 180);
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
    const mq = window.matchMedia("(min-width: 1280px)");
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
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
        <div
          ref={navRef}
          onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
          onMouseLeave={() => canHover() && scheduleClose()}
          className={`pointer-events-auto relative mx-auto max-w-7xl rounded-2xl px-3 transition-[background-color,box-shadow] duration-300 sm:px-5 ${
            onHero
              ? "bg-black/45 ring-1 ring-white/10 backdrop-blur-md"
              : "bg-[#0a0a0a]/85 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-white/10 backdrop-blur-xl"
          }`}
        >
          <div className="flex h-14 items-center justify-between gap-3 sm:h-16 lg:gap-2 xl:gap-3">
            {/* Logo */}
            <Link href="/" aria-label="Season Marketing home" className="group flex shrink-0 items-center gap-2.5">
              <LogoMark className="h-8 w-8 shrink-0 text-brand-500 transition-transform duration-300 group-hover:scale-105 lg:h-9 lg:w-9" />
              <span className={`whitespace-nowrap font-display text-[17px] font-extrabold leading-none tracking-tight transition-colors sm:text-xl lg:text-[18px] xl:text-xl ${light ? "text-white" : "text-ink"}`}>
                Season<span className="text-brand-500">Marketing</span>
              </span>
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
                    className={`relative flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[13.5px] font-semibold transition-colors duration-200 xl:px-4 xl:text-[14px] ${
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
                    <FontAwesomeIcon icon={faChevronDown} className={`!h-2.5 opacity-60 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                    {current && !open && <span aria-hidden="true" className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-brand-500" />}
                  </button>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="hidden items-center gap-1.5 lg:flex xl:gap-2">
              <Link
                href="/sign-in"
                className={`inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-[13.5px] font-semibold transition-colors xl:px-4 xl:text-sm ${light ? "text-white hover:bg-white/10" : "text-ink hover:bg-neutral-100"}`}
              >
                Sign in
              </Link>
              <Link
                href="/dashboard/listings/new"
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-brand-500 px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-brand-600 xl:px-5 xl:text-sm"
              >
                <FontAwesomeIcon icon={faPlus} className="!h-3" />
                Post property
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => setIsMobileOpen((v) => !v)}
              aria-label={isMobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileOpen}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors lg:hidden ${light ? "bg-white/15 text-white hover:bg-white/25" : "bg-neutral-100 text-ink hover:bg-neutral-200"}`}
            >
              <FontAwesomeIcon icon={isMobileOpen ? faXmark : faBars} className="!h-4" />
            </button>
          </div>

          {/* Desktop mega menu */}
          <div
            aria-hidden={!menuOpen}
            className={`absolute inset-x-0 top-full mt-2 hidden transition-all duration-200 ease-out lg:block ${
              menuOpen ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0"
            }`}
          >
            <div className="overflow-hidden rounded-2xl bg-ink shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] ring-1 ring-white/10 backdrop-blur-xl">
              <div className="max-h-[70vh] overflow-y-auto p-8">
                <div className={`grid gap-x-8 gap-y-8 ${gridClass}`}>
                  {menu.columns.map((col) => (
                    <div key={col.title}>
                      <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-brand-400">{col.title}</h4>
                      <ul className="space-y-0.5">
                        {col.links.map((link, idx) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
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
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-white/[0.04] px-8 py-4">
                <p className="text-sm text-white/70">{menu.cta.text}</p>
                <Link
                  href={menu.cta.href}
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

      {/* Mobile menu */}
      <div
        aria-hidden={!isMobileOpen}
        onClick={() => setIsMobileOpen(false)}
        className={`fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm transition-[opacity,visibility] duration-300 lg:hidden ${
          isMobileOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute right-0 top-0 flex h-dvh w-[90%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            isMobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
            <Link href="/" onClick={() => setIsMobileOpen(false)} tabIndex={isMobileOpen ? 0 : -1} aria-label="Season Marketing home" className="flex items-center gap-2.5">
              <LogoMark className="h-8 w-8 shrink-0 text-brand-500" />
              <span className="font-display text-lg font-extrabold tracking-tight text-ink">
                Season<span className="text-brand-500">Marketing</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              tabIndex={isMobileOpen ? 0 : -1}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-ink hover:bg-neutral-200"
            >
              <FontAwesomeIcon icon={faXmark} className="!h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-5">
            <div className="mb-5 grid grid-cols-4 gap-2">
              {QUICK_LINKS.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  tabIndex={isMobileOpen ? 0 : -1}
                  onClick={() => setIsMobileOpen(false)}
                  className="flex flex-col items-center gap-2 rounded-xl bg-[#f6f4f0] py-3.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-50"
                >
                  <FontAwesomeIcon icon={q.icon} className="!h-5 text-brand-500" />
                  {q.label}
                </Link>
              ))}
            </div>

            {MENU_KEYS.map((key) => {
              const m = MENU_DATA[key];
              const open = mobileSection === key;
              return (
                <div key={key} className="border-b border-neutral-100">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setMobileSection(open ? null : key)}
                    className="flex min-h-[54px] w-full items-center justify-between text-[16px] font-semibold text-ink"
                  >
                    {m.label}
                    <FontAwesomeIcon icon={faChevronDown} className={`!h-3 text-neutral-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <div className="pb-5 pt-1">
                        {m.columns.map((col) => (
                          <div key={col.title} className="mb-4 last:mb-0">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-600">{col.title}</p>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                              {col.links.map((link, idx) => (
                                <Link
                                  key={link.label}
                                  href={link.href}
                                  tabIndex={open && isMobileOpen ? 0 : -1}
                                  onClick={() => setIsMobileOpen(false)}
                                  className={`block truncate rounded-md py-2 text-[14px] ${idx === 0 ? "font-semibold text-ink" : "text-neutral-600"}`}
                                >
                                  {link.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-neutral-200 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <Link
              href="/sign-in"
              tabIndex={isMobileOpen ? 0 : -1}
              onClick={() => setIsMobileOpen(false)}
              className="flex h-12 items-center justify-center rounded-full border border-neutral-300 text-sm font-semibold text-ink hover:border-ink"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard/listings/new"
              tabIndex={isMobileOpen ? 0 : -1}
              onClick={() => setIsMobileOpen(false)}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 text-sm font-semibold text-white hover:bg-brand-600"
            >
              <FontAwesomeIcon icon={faPlus} className="!h-3" />
              Post property
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}