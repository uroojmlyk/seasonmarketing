// FILE PATH: app/(dashboard)/dashboard/layout.tsx   (REPLACE)
"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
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
  faCity,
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

/* Har role ka menu ek hi tarteeb me: Dashboard, My listings, rabte (leads), role ke apne kaam, profile.
   "Post property" menu ke upar alag bara button hai (har us role ke liye jo listing kar sakta hai). */
const LISTINGS_ITEM: MenuItem = { name: "My Listings", href: "/dashboard/listings", icon: faBuilding };
const oneList = (...items: MenuItem[]): MenuGroup[] => [{ label: "", items: [...items, PROFILE_ITEM] }];

/** /dashboard/partner wale roles (consultant, marketing company, contractor, property manager waghera) */
function partnerMenu(role: UserRole): MenuGroup[] {
  return oneList(
    { name: "Dashboard", href: "/dashboard/partner", icon: faGauge },
    ...(ROLE_META[role].canList ? [LISTINGS_ITEM] : []),
    { name: "Browse Properties", href: "/properties", icon: faMagnifyingGlass },
    { name: "Societies", href: "/societies", icon: faMap }
  );
}

const ROLE_MENUS: Record<UserRole, MenuGroup[]> = {
  buyer_tenant: oneList(
    { name: "Saved Properties", href: "/dashboard/buyer", icon: faHeart },
    LISTINGS_ITEM,
    { name: "My Enquiries", href: "/dashboard/buyer/enquiries", icon: faEnvelope },
    { name: "Saved Searches", href: "/dashboard/buyer/searches", icon: faBook }
  ),
  owner: oneList({ name: "Dashboard", href: "/dashboard/owner", icon: faGauge }, LISTINGS_ITEM, { name: "Enquiries", href: "/dashboard/owner/leads", icon: faEnvelope }),
  agent: oneList(
    { name: "Dashboard", href: "/dashboard/agent", icon: faGauge },
    LISTINGS_ITEM,
    { name: "Leads", href: "/dashboard/agent/leads", icon: faEnvelope },
    { name: "Subscription", href: "/dashboard/agent/subscription", icon: faCrown }
  ),
  agency_admin: oneList(
    { name: "Dashboard", href: "/dashboard/agency", icon: faGauge },
    LISTINGS_ITEM,
    { name: "Leads", href: "/dashboard/agency/leads", icon: faEnvelope },
    { name: "My Team", href: "/dashboard/agency/team", icon: faUsers }
  ),
  developer: oneList(
    { name: "My Projects", href: "/dashboard/developer", icon: faGauge },
    LISTINGS_ITEM,
    { name: "Add Project", href: "/dashboard/developer/new", icon: faCity }
  ),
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
  // "My Listings": nayi listing wala page is me shamil nahi (us ka apna button hai)
  if (path === "/dashboard/listings") return pathname === path || pathname.startsWith("/dashboard/listings/edit");
  return pathname === path || pathname.startsWith(path + "/");
}

/* ============================================
   SIDEBAR
   ============================================ */

/** Listing post karne ke baad wapas kahan jana hai */
const postHref = (role: UserRole) => (ROLE_META[role].staff ? "/dashboard/listings/new?returnTo=/dashboard/admin/listings" : "/dashboard/listings/new");

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} aria-label="Season Marketing website" className="flex min-w-0 items-center gap-2.5">
      <LogoMark className="h-9 w-9 shrink-0 text-brand-500" />
      <span className="min-w-0 leading-tight">
        <span className="block whitespace-nowrap text-lg font-extrabold tracking-tight">
          <span className="text-ink">Season</span>
          <span className="text-brand-500">Marketing</span>
        </span>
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
    <div className="flex h-full flex-col text-ink">
      <div className="flex h-[72px] shrink-0 items-center px-5">
        <Brand onNavigate={onNavigate} />
      </div>

      {ROLE_META[role].canList && (
        <div className="px-4 pb-2 pt-1">
          <Link
            href={postHref(role)}
            onClick={onNavigate}
            className="flex h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-brand-500 text-[16px] font-bold text-white transition-colors hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30"
          >
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
            Post property
          </Link>
        </div>
      )}

      <nav aria-label="Dashboard menu" className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {groups.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            {group.label && <p className="mb-1 px-3.5 text-[13px] font-semibold text-neutral-600">{group.label}</p>}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isItemActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15.5px] font-semibold transition-colors ${
                        active ? "bg-white text-ink shadow-[0_6px_18px_-10px_rgba(15,19,17,0.45)]" : "text-neutral-800 hover:bg-white/60 hover:text-ink"
                      }`}
                    >
                      <FontAwesomeIcon icon={item.icon} className={`h-4 w-4 shrink-0 ${active ? "text-brand-600" : "text-neutral-600"}`} fixedWidth />
                      <span className="min-w-0 truncate">{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-ink/10 p-4">
        <div className="flex items-center gap-3 px-1">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-extrabold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold text-ink">{name || "Account"}</p>
            <p className="truncate text-[13px] font-medium text-neutral-700">{ROLE_LABELS[role]}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white/70 text-[13.5px] font-bold text-ink transition-colors hover:bg-white"
          >
            <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-3 w-3" />
            Website
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white/70 text-[13.5px] font-bold text-ink transition-colors hover:bg-white hover:text-red-700"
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
      <div className="dash-bg flex min-h-screen items-center justify-center">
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
    <div className="dash-bg flex min-h-screen">
      <a href="#dash-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-bold">
        Skip to content
      </a>

      {/* Desktop sidebar: sheeshe jaisa halka panel */}
      <aside className="hidden w-[284px] shrink-0 py-4 pl-4 lg:sticky lg:top-0 lg:block lg:h-[calc(100vh/var(--z))]">
        <div className="h-full overflow-hidden rounded-3xl border border-white/80 bg-white/50 backdrop-blur-xl">{sidebar()}</div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[300px] max-w-[88vw] bg-[#f3f1ee] shadow-2xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl text-ink hover:bg-white"
            >
              <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
            </button>
            {sidebar(() => setOpen(false))}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-white/80 bg-white/70 px-3 text-ink backdrop-blur-xl lg:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-white"
          >
            <FontAwesomeIcon icon={faBars} className="h-4 w-4" />
          </button>
          <Brand />
          {ROLE_META[user.role].canList && pathname !== "/dashboard/listings/new" && (
            <Link href={postHref(user.role)} className="ml-auto inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-brand-500 px-3.5 text-[14px] font-bold text-white hover:bg-brand-600">
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Post
            </Link>
          )}
        </header>

        {/* Content: sab pages ke liye ek jaisi spacing. Purani pages ka apna wrapper (min-h-screen, padding) neutralize hota hai. */}
        <main
          id="dash-main"
          className="dash-glass mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 [&>div:first-child]:min-h-0! [&>div:first-child]:bg-transparent! [&>div:first-child]:p-0!"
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
        <div className="dash-bg flex min-h-screen items-center justify-center">
          <FontAwesomeIcon icon={faSpinner} className="h-7 w-7 animate-spin text-brand-500" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}