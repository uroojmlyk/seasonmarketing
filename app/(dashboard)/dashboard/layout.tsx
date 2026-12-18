// FILE PATH: app/(dashboard)/dashboard/layout.tsx   (REPLACE)
"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faBars,
  faXmark,
  faGauge,
  faUsers,
  faBuilding,
  faFileLines,
  faFlag,
  faWallet,
  faGear,
  faRightFromBracket,
  faHeart,
  faEnvelope,
  faUserTie,
  faCrown,
  faBook,
  faChartLine,
  faSpinner,
  faArrowUpRightFromSquare,
  faUserPen,
  faPlus,
  faMap,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Role } from "@/lib/db/models/User";
import LogoMark from "@/components/ui/LogoMark";
import { ALL_ROLE_IDS, ROLE_META } from "@/lib/auth/role-config";
import { canAccessPath, roleHome } from "@/lib/auth/roles";

/* ============================================
   TYPES & DATA
   ============================================ */

type UserRole = Role;

interface MenuItem {
  name: string;
  href: string;
  icon: IconDefinition;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

// Naam ek hi jagah se (lib/auth/role-config.ts)
const ROLE_LABELS = Object.fromEntries(ALL_ROLE_IDS.map((r) => [r, ROLE_META[r].label])) as Record<UserRole, string>;

const PROFILE_ITEM: MenuItem = { name: "My Profile", href: "/dashboard/profile", icon: faUserPen };

/** 7 naye roles (consultant, marketing, contractor, online, manager, finance, services) ka menu */
function partnerMenu(role: UserRole): MenuGroup[] {
  const canList = ROLE_META[role].canList;
  return [
    {
      label: "Overview",
      items: [{ name: "Dashboard", href: "/dashboard/partner", icon: faGauge }],
    },
    ...(canList
      ? [
          {
            label: "Listings",
            items: [{ name: "Post Property", href: "/dashboard/listings/new?returnTo=/dashboard/partner", icon: faPlus }],
          },
        ]
      : []),
    {
      label: "Market",
      items: [
        { name: "Browse Properties", href: "/properties", icon: faMagnifyingGlass },
        { name: "Societies", href: "/societies", icon: faMap },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ];
}

const ROLE_MENUS: Record<UserRole, MenuGroup[]> = {
  buyer_tenant: [
    {
      label: "Your activity",
      items: [
        { name: "Saved Properties", href: "/dashboard/buyer", icon: faHeart },
        { name: "My Enquiries", href: "/dashboard/buyer/enquiries", icon: faEnvelope },
        { name: "Saved Searches", href: "/dashboard/buyer/searches", icon: faBook },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
  owner: [
    {
      label: "Listings",
      items: [
        { name: "My Properties", href: "/dashboard/owner", icon: faBuilding },
        { name: "Post Property", href: "/dashboard/listings/new", icon: faHouse },
      ],
    },
    {
      label: "Leads",
      items: [{ name: "Enquiries", href: "/dashboard/owner/leads", icon: faEnvelope }],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
  agent: [
    {
      label: "Overview",
      items: [{ name: "Dashboard", href: "/dashboard/agent", icon: faGauge }],
    },
    {
      label: "Listings & leads",
      items: [
        { name: "Leads", href: "/dashboard/agent/leads", icon: faEnvelope },
        { name: "My Listings", href: "/dashboard/agent/listings", icon: faBuilding },
      ],
    },
    {
      label: "Account",
      items: [{ name: "Subscription", href: "/dashboard/agent/subscription", icon: faCrown }, PROFILE_ITEM],
    },
  ],
  agency_admin: [
    {
      label: "Overview",
      items: [{ name: "Dashboard", href: "/dashboard/agency", icon: faGauge }],
    },
    {
      label: "Team & leads",
      items: [
        { name: "Leads", href: "/dashboard/agency/leads", icon: faEnvelope },
        { name: "Team Management", href: "/dashboard/agency/team", icon: faUsers },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
  developer: [
    {
      label: "Projects",
      items: [
        { name: "My Projects", href: "/dashboard/developer", icon: faBuilding },
        { name: "Post Project", href: "/dashboard/developer/new", icon: faHouse },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
  consultant: partnerMenu("consultant"),
  marketing_company: partnerMenu("marketing_company"),
  contractor: partnerMenu("contractor"),
  online_seller: partnerMenu("online_seller"),
  property_manager: partnerMenu("property_manager"),
  finance_legal: partnerMenu("finance_legal"),
  service_provider: partnerMenu("service_provider"),
  content_editor: [
    {
      label: "Content",
      items: [
        { name: "Content & Guides", href: "/dashboard/admin/content", icon: faBook },
        { name: "SEO Management", href: "/dashboard/admin/seo", icon: faChartLine },
      ],
    },
  ],
  moderator: [
    {
      label: "Moderation",
      items: [
        { name: "Projects", href: "/dashboard/admin/projects", icon: faBuilding },
        { name: "Verification Queue", href: "/dashboard/admin/verification", icon: faFileLines },
        { name: "Reports & Fraud", href: "/dashboard/admin/reports", icon: faFlag },
      ],
    },
  ],
  support_officer: [
    {
      label: "Support",
      items: [{ name: "Support Tickets", href: "/dashboard/admin/support", icon: faEnvelope }],
    },
  ],
  finance_operator: [
    {
      label: "Finance",
      items: [{ name: "Billing & Payments", href: "/dashboard/admin/billing", icon: faWallet }],
    },
  ],
  super_admin: [
    {
      label: "Overview",
      items: [{ name: "Dashboard", href: "/dashboard/admin", icon: faGauge }],
    },
    {
      label: "Operations",
      items: [
        { name: "Listings", href: "/dashboard/admin/listings", icon: faBuilding },
        { name: "Projects", href: "/dashboard/admin/projects", icon: faBuilding },
        { name: "Verification", href: "/dashboard/admin/verification", icon: faFileLines },
        { name: "Reports & Fraud", href: "/dashboard/admin/reports", icon: faFlag },
      ],
    },
    {
      label: "People & access",
      items: [{ name: "Users & Roles", href: "/dashboard/admin/users", icon: faUsers }],
    },
    {
      label: "Content & finance",
      items: [{ name: "Billing", href: "/dashboard/admin/billing", icon: faWallet }],
    },
    {
      label: "System",
      items: [{ name: "Settings", href: "/dashboard/admin/settings", icon: faGear }],
    },
  ],
};

/* ============================================
   HELPERS
   ============================================ */

// Role ka home sirf exact match par active (warna "Dashboard" har sub page par active dikhta)
const EXACT_HREFS = new Set<string>(ALL_ROLE_IDS.map((r) => ROLE_META[r].home));

function isItemActive(pathname: string, href: string) {
  const path = href.split("?")[0];
  if (EXACT_HREFS.has(path)) return pathname === path;
  return pathname === path || pathname.startsWith(path + "/");
}

/* ============================================
   SIDEBAR
   ============================================ */

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} aria-label="Season Marketing website" className="flex min-w-0 items-center gap-2.5">
      <LogoMark className="h-9 w-9 shrink-0 text-brand-500" />
      <span className="min-w-0 leading-tight">
        <span className="block whitespace-nowrap text-lg font-extrabold tracking-tight">
          <span className="text-white">Season</span>
          <span className="text-brand-500">Marketing</span>
        </span>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Dashboard</span>
      </span>
    </Link>
  );
}

function SidebarContent({
  role,
  name,
  email,
  pathname,
  groups,
  onNavigate,
  onLogout,
}: {
  role: UserRole;
  name: string;
  email: string;
  pathname: string;
  groups: MenuGroup[];
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const initial = (name || email || "U").trim().charAt(0).toUpperCase();
  return (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-4">
        <Brand onNavigate={onNavigate} />
      </div>

      <nav aria-label="Dashboard menu" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-neutral-500">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isItemActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                        active ? "bg-brand-500 text-white" : "text-neutral-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <FontAwesomeIcon icon={item.icon} className="h-4 w-4 shrink-0" fixedWidth />
                      <span className="min-w-0 truncate">{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-extrabold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{name || "Account"}</p>
            <p className="truncate text-xs font-medium text-neutral-400">{ROLE_LABELS[role]}</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 text-xs font-bold text-neutral-200 hover:bg-white/10"
          >
            <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-3 w-3" />
            Website
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 text-xs font-bold text-neutral-200 hover:bg-red-500/20 hover:text-red-300"
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="h-3 w-3" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================
   SHELL
   ============================================ */

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const groups = useMemo(() => (user ? ROLE_MENUS[user.role] ?? ROLE_MENUS.buyer_tenant : []), [user]);

  const pageTitle = useMemo(() => {
    for (const g of groups) for (const item of g.items) if (isItemActive(pathname, item.href)) return item.name;
    return "Dashboard";
  }, [groups, pathname]);

  // Route badalne par mobile drawer band
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Drawer: Escape se band + background scroll lock
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Session nahi to sign-in (server-side guard pehle hi rokta hai; ye sirf expiry ke liye)
  useEffect(() => {
    if (!loading && !user) router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  // Dusre role ka dashboard khulne na paye (proxy.ts server par bhi rokta hai, ye client navigation ke liye)
  const allowed = !user || canAccessPath(user.role, pathname);
  useEffect(() => {
    if (user && !allowed) router.replace(roleHome(user.role));
  }, [user, allowed, router]);

  if (loading || !user || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100">
        <div className="flex flex-col items-center gap-3">
          <FontAwesomeIcon icon={faSpinner} className="h-7 w-7 animate-spin text-brand-500" />
          <p className="text-sm font-semibold text-neutral-600">Loading your dashboard</p>
        </div>
      </div>
    );
  }

  const sidebar = (onNavigate?: () => void) => (
    <SidebarContent
      role={user.role}
      name={user.name}
      email={user.email}
      pathname={pathname}
      groups={groups}
      onNavigate={onNavigate}
      onLogout={logout}
    />
  );

  return (
    <div className="flex min-h-screen bg-neutral-100">
      <a href="#dash-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-bold">
        Skip to content
      </a>

      {/* Desktop sidebar: sticky, poori height */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-[calc(100vh/var(--z))]">{sidebar()}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute right-2 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-neutral-300 hover:bg-white/10"
            >
              <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
            </button>
            {sidebar(() => setOpen(false))}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/10 bg-ink px-3 text-white lg:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10"
          >
            <FontAwesomeIcon icon={faBars} className="h-4 w-4" />
          </button>
          <Brand />
        </header>

        {/* Desktop top bar */}
        <header className="sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-neutral-200 bg-white px-8 lg:flex">
          <h1 className="text-base font-extrabold text-ink">{pageTitle}</h1>
          <p className="text-sm font-semibold text-neutral-600">
            {user.name} <span className="text-neutral-400">·</span> {ROLE_LABELS[user.role]}
          </p>
        </header>

        {/* Content: sab pages ke liye ek jaisi spacing. Purani pages ka apna wrapper (min-h-screen, padding) neutralize hota hai. */}
        <main
          id="dash-main"
          className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 [&>div:first-child]:min-h-0! [&>div:first-child]:bg-transparent! [&>div:first-child]:p-0!"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-neutral-100">
          <FontAwesomeIcon icon={faSpinner} className="h-7 w-7 animate-spin text-brand-500" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}