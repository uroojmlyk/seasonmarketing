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
import { faChevronDown, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import "@/components/ui/glass.css";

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
  { label: "Buy a home", href: "/properties?intent=buy&category=homes" },
  { label: "Rent a home", href: "/properties?intent=rent&category=homes" },
  { label: "Plots", href: "/properties?intent=buy&category=plots" },
  { label: "Shops, offices", href: "/properties?intent=buy&category=commercial" },
  { label: "New projects", href: "/projects" },
  { label: "Societies", href: "/societies" },
  { label: "Find an agent", href: "/agents" },
  { label: "Map", href: "/map-search" },
];

const HELP_LINKS = [
  { label: "Contact us", href: "/contact" },
  { label: "Help", href: "/help" },
  { label: "About us", href: "/about" },
  { label: "Agencies", href: "/agencies" },
  { label: "Advertise", href: "/advertise" },
  { label: "Terms", href: "/legal/terms" },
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
  // Navbar har page par, scroll par aur hover par bhi transparent sheesha rehta hai. Text hamesha safed.
  // Sheesha alag parat me hai (nav-glass), taake neeche khulne wala menu bhi peeche ka manzar dhundla kar sake.
  const onHero = isHome && !scrolled && !menuOpen && !isMobileOpen;
  const light = true;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-2.5 pt-2.5 sm:px-4 lg:pt-3">
        <div
          ref={navRef}
          onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
          onMouseLeave={() => canHover() && scheduleClose()}
          className={`pointer-events-auto relative isolate mx-auto max-w-7xl rounded-2xl pl-3 pr-2 text-white sm:px-5`}
        >
          <span aria-hidden="true" className={`nav-glass absolute inset-0 -z-10 rounded-2xl ${onHero ? "nav-glass-clear" : ""}`} />
          <div className="flex h-[58px] items-center justify-between gap-3 lg:h-[72px] lg:gap-4">
            {/* Logo */}
            <Link href="/" aria-label="Season Marketing home" className="flex shrink-0 items-center">
              <BrandLogo className="h-[38px] shrink-0 max-[429px]:h-[33px] max-[379px]:h-[27px] lg:h-[42px] xl:h-[48px]" />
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
                className="inline-flex h-11 items-center whitespace-nowrap rounded-xl bg-brand-500 px-4 text-[14px] font-bold text-white transition-colors hover:bg-brand-600 xl:px-5 xl:text-[15px]"
              >
                Post property
              </Link>
            </div>

            {/* Mobile: dono button par lafz likhe hain, kisi nishan ka matlab samajhna nahi parta */}
            <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
              <Link href="/dashboard/listings/new" prefetch={false} className="flex h-10 items-center whitespace-nowrap rounded-xl bg-brand-500 px-3 text-[14.5px] font-bold text-white max-[339px]:hidden">
                Post ad
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileReady(true);
                  setIsMobileOpen(true);
                }}
                aria-expanded={isMobileOpen}
                className={`flex h-10 items-center gap-2 rounded-xl px-3 text-[14.5px] font-bold ring-1 ring-inset ${light ? "bg-white/15 text-white ring-white/45" : "bg-white text-ink ring-neutral-400"}`}
              >
                <span aria-hidden="true" className="flex w-4 flex-col gap-[4px]">
                  <span className="h-[2px] rounded-full bg-current" />
                  <span className="h-[2px] rounded-full bg-current" />
                  <span className="h-[2px] rounded-full bg-current" />
                </span>
                Menu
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
            <div className="nav-glass nav-glass-menu overflow-hidden rounded-2xl text-white">
              <div className="max-h-[calc(100svh/var(--z,1)-190px)] overflow-y-auto overscroll-contain p-8">
                {!deskReady ? null : shownMenu === "agents" ? (
                  <AgentsMegaMenu open={menuOpen} onNavigate={() => setActiveMenu(null)} />
                ) : (
                <div className={`grid gap-x-8 gap-y-8 ${gridClass}`}>
                  {menu.columns.map((col) => (
                    <div key={col.title}>
                      <h4 className="mb-3 text-[14px] font-bold text-brand-400">{col.title}</h4>
                      <ul className="space-y-0.5">
                        {col.links.map((link, idx) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              prefetch={false}
                              tabIndex={menuOpen ? 0 : -1}
                              onClick={() => setActiveMenu(null)}
                              className={`group -mx-2 flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[14px] transition-colors hover:bg-white/15 ${
                                idx === 0 ? "font-semibold text-white" : "font-medium text-white/90"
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
              <div className="flex items-center justify-between gap-4 border-t border-white/15 px-8 py-4">
                <p className="text-sm text-white/85">{menu.cta.text}</p>
                <Link
                  href={menu.cta.href}
                  prefetch={false}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => setActiveMenu(null)}
                  className="group inline-flex h-10 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
                >
                  {menu.cta.label}
                  <FontAwesomeIcon icon={faArrowRight} className="!h-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu: transparent sheesha, bare button. Upar roz ke kaam, phir madad ke pages, aakhir me saare links */}
      <div
        role="dialog"
        aria-label="Menu"
        inert={!isMobileOpen}
        className={`glass-menu fixed inset-0 z-[120] flex flex-col text-white lg:hidden ${isMobileOpen ? "is-open" : "pointer-events-none"}`}
      >
        <div className="mx-2.5 mt-2.5 flex h-[58px] shrink-0 items-center justify-between pl-3 pr-2 sm:mx-4 sm:px-5">
          <Link href="/" onClick={() => setIsMobileOpen(false)} aria-label="Season Marketing home">
            <BrandLogo className="h-[38px] max-[389px]:h-[33px]" />
          </Link>
          <button type="button" onClick={() => setIsMobileOpen(false)} className="flex h-10 items-center rounded-xl bg-white/15 px-4 text-[15px] font-bold text-white ring-1 ring-inset ring-white/45">
            Close
          </button>
        </div>

        {mobileReady && (
          <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-3 sm:px-6">
            <p className="mb-2.5 text-[15px] font-bold text-white/85">What do you want to do?</p>
            <ul className="grid grid-cols-2 gap-2">
              {MAIN_LINKS.map((q) => (
                <li key={q.label}>
                  <Link href={q.href} prefetch={false} onClick={() => setIsMobileOpen(false)} className="flex h-14 items-center rounded-xl bg-white/10 px-4 text-[16px] font-bold text-white ring-1 ring-inset ring-white/25 active:bg-brand-500 active:text-white active:ring-brand-500">
                    {q.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mb-2.5 mt-6 text-[15px] font-bold text-white/85">Help and company</p>
            <ul className="grid grid-cols-2 gap-2">
              {HELP_LINKS.map((q) => (
                <li key={q.label}>
                  <Link href={q.href} prefetch={false} onClick={() => setIsMobileOpen(false)} className="flex h-12 items-center rounded-xl bg-white/10 px-4 text-[15px] font-bold text-white ring-1 ring-inset ring-white/25 active:bg-brand-500 active:text-white active:ring-brand-500">
                    {q.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mb-1 mt-6 text-[15px] font-bold text-white/85">All links</p>
            {MENU_KEYS.map((key) => {
              const m = MENU_DATA[key];
              const open = mobileSection === key;
              return (
                <div key={key} className="border-b border-white/20">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setMobileSection(open ? null : key)}
                    className="flex min-h-[52px] w-full items-center justify-between text-[16px] font-bold text-white"
                  >
                    {m.label}
                    <FontAwesomeIcon icon={faChevronDown} className={`!h-3 text-white/80 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <div className="pb-5 pt-1">
                      {key === "agents" && <AgentsMobileMenu open onNavigate={() => setIsMobileOpen(false)} />}
                      {m.columns.map((col) => (
                        <div key={col.title} className="mb-4 last:mb-0">
                          <p className="mb-1 text-[14px] font-bold text-brand-400">{col.title}</p>
                          <div className="grid grid-cols-2 gap-x-4">
                            {col.links.map((link) => (
                              <Link
                                key={link.label}
                                href={link.href}
                                prefetch={false}
                                onClick={() => setIsMobileOpen(false)}
                                className="flex min-h-[44px] items-center text-[15px] font-medium leading-snug text-white/90"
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

        <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-white/15 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <Link href="/sign-in" prefetch={false} onClick={() => setIsMobileOpen(false)} className="flex h-12 items-center justify-center rounded-xl text-[16px] font-bold bg-white/10 text-white ring-1 ring-inset ring-white/45">
            Sign in
          </Link>
          <Link href="/dashboard/listings/new" prefetch={false} onClick={() => setIsMobileOpen(false)} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 text-[16px] font-bold text-white">
            Post property
          </Link>
        </div>
      </div>
    </>
  );
}