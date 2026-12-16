// FILE PATH: app/(dashboard)/dashboard/admin/users/page.tsx   (REPLACE)
// Admin > Users & Roles.
// "People" view: search, status tabs, account type filter, bulk approve, har row par menu
//   (Review, Approve, Change role, Suspend, Block, Delete). Row par click = Review panel.
// "Roles" view: 17 roles group wise, har role ke users, kis ko approval chahiye, kaun listing kar sakta hai.
// Filters aur paging server par hote hain (/api/admin/users), is liye hazaron users par bhi tez.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBan,
  faBriefcase,
  faBuilding,
  faBullhorn,
  faChevronLeft,
  faChevronRight,
  faCircleCheck,
  faCity,
  faClock,
  faEllipsisVertical,
  faEye,
  faHelmetSafety,
  faKey,
  faLaptopHouse,
  faLock,
  faLockOpen,
  faMagnifyingGlass,
  faScaleBalanced,
  faScrewdriverWrench,
  faSearchDollar,
  faShieldHalved,
  faSpinner,
  faTrashCan,
  faUserGear,
  faUserShield,
  faUserTie,
  faUsers,
  faUsersGear,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { ROLE_META, STAFF_ROLE_IDS, type RoleId } from "@/lib/auth/role-config";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { DashPage, EmptyState, ErrorBlock, LoadingBlock, PageHeader } from "@/features/dashboard/components/DashUI";
import AdminUserDrawer, { AccountBadge } from "@/features/dashboard/components/AdminUserDrawer";

/* ---------------- data ---------------- */

interface DBUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
  verificationStatus?: string;
  avatarUrl?: string;
  createdAt: string;
  lastLoginAt?: string;
  profile?: { businessName?: string; city?: string };
}

interface Counts {
  total: number;
  waiting: number;
  verified: number;
  rejected: number;
  suspended: number;
  blocked: number;
  byRole: Record<string, number>;
  waitingByRole: Record<string, number>;
}

const EMPTY_COUNTS: Counts = { total: 0, waiting: 0, verified: 0, rejected: 0, suspended: 0, blocked: 0, byRole: {}, waitingByRole: {} };

const ROLE_ICON: Record<RoleId, IconDefinition> = {
  agent: faUserTie,
  agency_admin: faBuilding,
  consultant: faBriefcase,
  marketing_company: faBullhorn,
  developer: faCity,
  contractor: faHelmetSafety,
  online_seller: faLaptopHouse,
  property_manager: faUsersGear,
  owner: faKey,
  buyer_tenant: faSearchDollar,
  finance_legal: faScaleBalanced,
  service_provider: faScrewdriverWrench,
  content_editor: faUserGear,
  moderator: faShieldHalved,
  support_officer: faUserGear,
  finance_operator: faUserGear,
  super_admin: faUserShield,
};

const ROLE_GROUPS: { title: string; text: string; roles: RoleId[] }[] = [
  { title: "Buyers and owners", text: "People buying, renting or selling their own property", roles: ["buyer_tenant", "owner"] },
  {
    title: "Property professionals",
    text: "Agents, agencies and others who market property for clients",
    roles: ["agent", "agency_admin", "marketing_company", "consultant", "online_seller", "property_manager"],
  },
  { title: "Builders and services", text: "Developers, contractors, legal, finance and service partners", roles: ["developer", "contractor", "finance_legal", "service_provider"] },
  { title: "Season team (staff)", text: "Created by a super admin only, never through sign up", roles: [...STAFF_ROLE_IDS] },
];

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "waiting", label: "Waiting for approval" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Rejected" },
  { id: "suspended", label: "Suspended" },
  { id: "blocked", label: "Blocked" },
] as const;
type StatusTab = (typeof STATUS_TABS)[number]["id"];

const PAGE_SIZE = 25;

const isWaiting = (u: DBUser) => u.status === "pending_verification" || u.verificationStatus === "pending";
const initials = (n: string) =>
  n
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "U";
const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
const fmtMobile = (v?: string) => (v && /^\d{11}$/.test(v) ? `${v.slice(0, 4)} ${v.slice(4)}` : v ?? "");
const roleName = (r: string) => (r in ROLE_META ? ROLE_META[r as RoleId].label : r);

/* ---------------- small parts ---------------- */

function Avatar({ u, size = "h-10 w-10" }: { u: DBUser; size?: string }) {
  return u.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={u.avatarUrl} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-brand-500`}>{initials(u.name)}</span>
  );
}

function RoleTag({ role }: { role: string }) {
  const icon = ROLE_ICON[role as RoleId] ?? faUsers;
  const staff = (STAFF_ROLE_IDS as readonly string[]).includes(role);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold ring-1 ${
        staff ? "bg-ink text-white ring-ink" : "bg-white text-neutral-700 ring-neutral-200"
      }`}
    >
      <FontAwesomeIcon icon={icon} className={`h-3 w-3 ${staff ? "text-brand-400" : "text-neutral-400"}`} />
      {roleName(role)}
    </span>
  );
}

function RoleSelect({ value, onChange, id, includeAll = false, className = "" }: { value: string; onChange: (v: string) => void; id: string; includeAll?: boolean; className?: string }) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-10 rounded-lg border border-neutral-300 bg-white px-3 pr-8 text-sm font-medium text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 ${className}`}
    >
      {includeAll && <option value="">All account types</option>}
      {ROLE_GROUPS.map((g) => (
        <optgroup key={g.title} label={g.title}>
          {g.roles.map((r) => (
            <option key={r} value={r}>
              {ROLE_META[r].label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

type MenuAction = "review" | "approve" | "role" | "suspend" | "block" | "delete";

function RowMenu({ user, canChangeRole, onAction }: { user: DBUser; canChangeRole: boolean; onAction: (a: MenuAction) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const item = (a: MenuAction, label: string, icon: IconDefinition, danger = false) => (
    <button
      type="button"
      role="menuitem"
      onClick={(e) => {
        e.stopPropagation();
        setOpen(false);
        onAction(a);
      }}
      className={`flex w-full items-center gap-3 px-3.5 py-2 text-left text-sm ${danger ? "text-red-600 hover:bg-red-50" : "text-neutral-800 hover:bg-neutral-50"}`}
    >
      <FontAwesomeIcon icon={icon} className={`h-3.5 w-3.5 ${danger ? "" : "text-neutral-400"}`} />
      {label}
    </button>
  );

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={`Actions for ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-ink"
      >
        <FontAwesomeIcon icon={faEllipsisVertical} className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-30 w-52 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1.5 shadow-xl shadow-black/10">
          {item("review", "Review and edit", faEye)}
          {isWaiting(user) && item("approve", "Approve", faCircleCheck)}
          {canChangeRole && item("role", "Change account type", faUserGear)}
          <div className="my-1.5 border-t border-neutral-100" />
          {item("suspend", user.status === "suspended" ? "Reactivate" : "Suspend", user.status === "suspended" ? faLockOpen : faLock)}
          {item("block", user.status === "blocked" ? "Unblock" : "Block", faBan)}
          {canChangeRole && item("delete", "Delete user", faTrashCan, true)}
        </div>
      )}
    </div>
  );
}

function Modal({ title, children, onClose, footer }: { title: string; children: React.ReactNode; onClose: () => void; footer: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <h3 className="text-base font-bold text-ink">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-ink">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div className="px-5 py-5 text-sm leading-relaxed text-neutral-700">{children}</div>
        <div className="flex justify-end gap-2 border-t border-neutral-100 bg-neutral-50 px-5 py-3.5">{footer}</div>
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const isSuper = me?.role === "super_admin";

  const [view, setView] = useState<"people" | "roles">("people");
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [roleFilter, setRoleFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState<DBUser[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const [reviewId, setReviewId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ user: DBUser; type: "suspend" | "block" | "delete" } | null>(null);
  const [roleEdit, setRoleEdit] = useState<{ user: DBUser; role: string } | null>(null);

  // Search 300ms baad (har key par request nahi)
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const reqId = useRef(0);
  const load = useCallback(
    async (silent = false) => {
      const id = ++reqId.current;
      if (!silent) setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort });
      if (statusTab !== "all") params.set("status", statusTab);
      if (roleFilter) params.set("role", roleFilter);
      if (q) params.set("q", q);
      try {
        const res = await fetch(`/api/admin/users?${params}`, { cache: "no-store" });
        const json = await res.json().catch(() => null);
        if (id !== reqId.current) return; // purani request ka jawab ignore
        if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not load users.");
        setUsers(json.data.users);
        setTotal(json.data.pagination?.total ?? json.data.users.length);
        setCounts({ ...EMPTY_COUNTS, ...(json.data.counts ?? {}) });
        setLoadError("");
      } catch (e) {
        if (id === reqId.current) setLoadError(e instanceof Error ? e.message : "Could not load users.");
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    [page, sort, statusTab, roleFilter, q]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => setSelected(new Set()), [page, statusTab, roleFilter, q, sort]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function patch(id: string, body: Record<string, unknown>) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) throw new Error(json?.error ?? "Action failed.");
  }

  async function approve(list: DBUser[]) {
    setBusy("approve");
    let ok = 0;
    const failed: string[] = [];
    for (const u of list) {
      try {
        await patch(u._id, { action: "approve" });
        ok++;
      } catch (e) {
        failed.push(`${u.name}: ${e instanceof Error ? e.message : "failed"}`);
      }
    }
    setBusy(null);
    setSelected(new Set());
    setToast(failed.length ? { tone: "error", text: `${ok} approved. Not approved: ${failed.join("; ")}` } : { tone: "ok", text: ok === 1 ? `${list[0].name} approved.` : `${ok} accounts approved.` });
    load(true);
  }

  async function runConfirm() {
    if (!confirm) return;
    const { user, type } = confirm;
    setBusy("confirm");
    try {
      if (type === "delete") {
        const res = await fetch(`/api/admin/users/${user._id}`, { method: "DELETE" });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not delete.");
        setToast({ tone: "ok", text: `${user.name} deleted.` });
      } else {
        const undo = (type === "suspend" && user.status === "suspended") || (type === "block" && user.status === "blocked");
        const status = undo ? "active" : type === "suspend" ? "suspended" : "blocked";
        await patch(user._id, { action: "status", status });
        setToast({ tone: "ok", text: undo ? `${user.name} can sign in again.` : `${user.name} ${status}.` });
      }
      setConfirm(null);
      load(true);
    } catch (e) {
      setToast({ tone: "error", text: e instanceof Error ? e.message : "Action failed." });
    } finally {
      setBusy(null);
    }
  }

  async function saveRole() {
    if (!roleEdit) return;
    setBusy("role");
    try {
      await patch(roleEdit.user._id, { action: "role", role: roleEdit.role });
      setToast({ tone: "ok", text: `${roleEdit.user.name} is now ${roleName(roleEdit.role)}.` });
      setRoleEdit(null);
      load(true);
    } catch (e) {
      setToast({ tone: "error", text: e instanceof Error ? e.message : "Could not change the role." });
    } finally {
      setBusy(null);
    }
  }

  function onAction(u: DBUser, a: MenuAction) {
    if (a === "review") setReviewId(u._id);
    else if (a === "approve") approve([u]);
    else if (a === "role") setRoleEdit({ user: u, role: u.role });
    else setConfirm({ user: u, type: a });
  }

  const tabCount = (id: StatusTab) =>
    id === "all" ? counts.total : id === "waiting" ? counts.waiting : id === "verified" ? counts.verified : id === "rejected" ? counts.rejected : id === "suspended" ? counts.suspended : counts.blocked;

  const selectedUsers = users.filter((u) => selected.has(u._id));
  const selectableIds = users.filter(isWaiting).map((u) => u._id);
  const allSelected = selectableIds.length > 0 && selectableIds.every((id) => selected.has(id));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(page * PAGE_SIZE, total);

  const filtersOn = statusTab !== "all" || !!roleFilter || !!q;
  const clearFilters = () => {
    setStatusTab("all");
    setRoleFilter("");
    setSearch("");
    setQ("");
    setPage(1);
  };

  const goRole = (r: string) => {
    setRoleFilter(r);
    setStatusTab("all");
    setPage(1);
    setView("people");
  };

  const stats = useMemo(
    () => [
      { label: "Total users", value: counts.total, icon: faUsers, onClick: () => clearFilters() },
      {
        label: "Waiting for approval",
        value: counts.waiting,
        icon: faClock,
        accent: counts.waiting > 0,
        onClick: () => {
          setView("people");
          setStatusTab("waiting");
          setPage(1);
        },
      },
      {
        label: "Verified partners",
        value: counts.verified,
        icon: faCircleCheck,
        onClick: () => {
          setView("people");
          setStatusTab("verified");
          setPage(1);
        },
      },
      {
        label: "Suspended or blocked",
        value: counts.suspended + counts.blocked,
        icon: faBan,
        onClick: () => {
          setView("people");
          setStatusTab(counts.blocked > counts.suspended ? "blocked" : "suspended");
          setPage(1);
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [counts]
  );

  return (
    <DashPage>
      <PageHeader
        title="Users and roles"
        description="Approve new partners, manage accounts and see who has which account type."
        actions={
          <div className="inline-flex rounded-lg border border-neutral-300 bg-white p-1" role="tablist" aria-label="View">
            {(["people", "roles"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`h-8 rounded-md px-4 text-sm font-semibold capitalize transition-colors ${view === v ? "bg-ink text-white" : "text-neutral-600 hover:text-ink"}`}
              >
                {v}
              </button>
            ))}
          </div>
        }
      />

      {/* Stats strip */}
      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-neutral-200 bg-white lg:grid-cols-4">
        {stats.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={s.onClick}
            className={`flex items-center gap-3.5 p-4 text-left transition-colors hover:bg-neutral-50 sm:p-5 ${i % 2 === 1 ? "border-l border-neutral-200" : ""} ${i >= 2 ? "border-t border-neutral-200 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${s.accent ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-600"}`}>
              <FontAwesomeIcon icon={s.icon} className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-bold leading-none tracking-tight text-ink">{loading && !counts.total ? "–" : s.value.toLocaleString()}</span>
              <span className={`mt-1 block text-[13px] font-medium leading-snug ${s.accent ? "text-brand-700" : "text-neutral-500"}`}>{s.label}</span>
            </span>
          </button>
        ))}
      </div>

      {toast && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${toast.tone === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"}`}
        >
          <span className="flex items-start gap-2.5">
            <FontAwesomeIcon icon={toast.tone === "ok" ? faCircleCheck : faXmark} className="mt-0.5 h-4 w-4 shrink-0" />
            {toast.text}
          </span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      )}

      {view === "people" ? (
        <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {/* Status tabs */}
          <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-neutral-200 px-3 sm:px-4">
            {STATUS_TABS.map((t) => {
              const on = statusTab === t.id;
              const c = tabCount(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setStatusTab(t.id);
                    setPage(1);
                  }}
                  className={`relative inline-flex shrink-0 items-center gap-2 px-3 py-3.5 text-sm font-semibold transition-colors ${on ? "text-ink" : "text-neutral-500 hover:text-ink"}`}
                >
                  {t.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                      t.id === "waiting" && c > 0 ? "bg-brand-500 text-white" : on ? "bg-ink text-white" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {c}
                  </span>
                  {on && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-500" />}
                </button>
              );
            })}
          </div>

          {/* Toolbar */}
          <div className="flex flex-col gap-2.5 border-b border-neutral-200 bg-neutral-50/60 px-4 py-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, mobile, business or city"
                aria-label="Search users"
                className="h-10 w-full rounded-lg border border-neutral-300 bg-white pl-9 pr-3 text-sm text-ink outline-none placeholder:text-neutral-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
              />
            </div>
            <div className="flex gap-2.5">
              <RoleSelect
                id="role-filter"
                includeAll
                value={roleFilter}
                onChange={(v) => {
                  setRoleFilter(v);
                  setPage(1);
                }}
                className="min-w-0 flex-1 md:w-56 md:flex-none"
              />
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name">Name A to Z</option>
              </select>
            </div>
          </div>

          {/* Bulk bar */}
          {selected.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-200 bg-brand-50 px-4 py-2.5 text-sm">
              <span className="font-semibold text-ink">{selected.size} selected</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelected(new Set())} className="h-9 rounded-lg px-3 font-semibold text-neutral-600 hover:bg-white">
                  Clear
                </button>
                <button
                  type="button"
                  disabled={busy === "approve"}
                  onClick={() => approve(selectedUsers)}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-500 px-4 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
                >
                  <FontAwesomeIcon icon={busy === "approve" ? faSpinner : faCircleCheck} className={`h-3.5 w-3.5 ${busy === "approve" ? "animate-spin" : ""}`} />
                  Approve selected
                </button>
              </div>
            </div>
          )}

          {/* List */}
          {loadError && !users.length ? (
            <ErrorBlock message={loadError} onRetry={() => load()} />
          ) : loading && !users.length ? (
            <LoadingBlock label="Loading users" />
          ) : users.length === 0 ? (
            <EmptyState
              title={statusTab === "waiting" && !q && !roleFilter ? "Nobody is waiting for approval" : "No users match"}
              text={filtersOn ? "Try another search or clear the filters." : "New sign ups will appear here."}
              action={
                filtersOn ? (
                  <button type="button" onClick={clearFilters} className="h-9 rounded-lg border border-neutral-300 px-4 text-sm font-semibold text-ink hover:bg-neutral-50">
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className={loading ? "opacity-60 transition-opacity" : ""}>
              {/* Desktop table */}
              <table className="hidden w-full text-left text-sm md:table">
                <thead className="border-b border-neutral-200 text-xs font-semibold text-neutral-500">
                  <tr>
                    <th className="w-12 py-3 pl-4">
                      <input
                        type="checkbox"
                        aria-label="Select all waiting accounts on this page"
                        disabled={!selectableIds.length}
                        checked={allSelected}
                        onChange={() => setSelected(allSelected ? new Set() : new Set(selectableIds))}
                        className="h-4 w-4 accent-[var(--color-brand-500)] disabled:opacity-30"
                      />
                    </th>
                    <th className="px-3 py-3">User</th>
                    <th className="px-3 py-3">Account type</th>
                    <th className="hidden px-3 py-3 lg:table-cell">Contact</th>
                    <th className="px-3 py-3">Joined</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="w-36 py-3 pr-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {users.map((u) => {
                    const waiting = isWaiting(u);
                    return (
                      <tr key={u._id} onClick={() => setReviewId(u._id)} className={`cursor-pointer transition-colors hover:bg-neutral-50 ${selected.has(u._id) ? "bg-brand-50/50" : ""}`}>
                        <td className="py-3 pl-4" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`Select ${u.name}`}
                            disabled={!waiting}
                            checked={selected.has(u._id)}
                            onChange={() =>
                              setSelected((p) => {
                                const n = new Set(p);
                                if (n.has(u._id)) n.delete(u._id);
                                else n.add(u._id);
                                return n;
                              })
                            }
                            className="h-4 w-4 accent-[var(--color-brand-500)] disabled:opacity-20"
                          />
                        </td>
                        <td className="max-w-[260px] px-3 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar u={u} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">{u.name}</p>
                              <p className="truncate text-xs text-neutral-500">{u.profile?.businessName || u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <RoleTag role={u.role} />
                        </td>
                        <td className="hidden px-3 py-3 lg:table-cell">
                          <p className="whitespace-nowrap text-neutral-800">{fmtMobile(u.phone) || <span className="text-neutral-400">No mobile</span>}</p>
                          <p className="truncate text-xs text-neutral-500">{u.profile?.city || u.email}</p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-neutral-600">{fmtDate(u.createdAt)}</td>
                        <td className="px-3 py-3">
                          <AccountBadge status={u.status} verification={u.verificationStatus} />
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center justify-end gap-1">
                            {waiting && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  approve([u]);
                                }}
                                disabled={busy === "approve"}
                                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
                              >
                                <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" />
                                Approve
                              </button>
                            )}
                            <RowMenu user={u} canChangeRole={isSuper && u._id !== me?.id} onAction={(a) => onAction(u, a)} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mobile cards */}
              <ul className="divide-y divide-neutral-100 md:hidden">
                {users.map((u) => (
                  <li key={u._id} className="flex items-start gap-3 px-4 py-3.5" onClick={() => setReviewId(u._id)}>
                    <Avatar u={u} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{u.name}</p>
                          <p className="truncate text-xs text-neutral-500">
                            {roleName(u.role)}
                            {u.profile?.city ? ` · ${u.profile.city}` : ""}
                          </p>
                        </div>
                        <RowMenu user={u} canChangeRole={isSuper && u._id !== me?.id} onAction={(a) => onAction(u, a)} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <AccountBadge status={u.status} verification={u.verificationStatus} />
                        <span className="text-xs text-neutral-500">Joined {fmtDate(u.createdAt)}</span>
                      </div>
                      {isWaiting(u) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            approve([u]);
                          }}
                          className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-semibold text-white"
                        >
                          <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {/* Pagination */}
              <div className="flex items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3 text-sm text-neutral-600">
                <span>
                  Showing <span className="font-semibold text-ink">{from}</span> to <span className="font-semibold text-ink">{to}</span> of{" "}
                  <span className="font-semibold text-ink">{total.toLocaleString()}</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Previous page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
                  </button>
                  <span className="px-2 tabular-nums">
                    {page} / {pages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pages}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Next page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                  >
                    <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* ROLES VIEW */
        <div className="space-y-6">
          {ROLE_GROUPS.map((g) => {
            const groupTotal = g.roles.reduce((s, r) => s + (counts.byRole[r] ?? 0), 0);
            return (
              <section key={g.title} className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                <div className="flex flex-wrap items-end justify-between gap-2 border-b border-neutral-200 px-5 py-4">
                  <div>
                    <h2 className="text-base font-bold text-ink">{g.title}</h2>
                    <p className="mt-0.5 text-sm text-neutral-500">{g.text}</p>
                  </div>
                  <span className="text-sm font-semibold text-neutral-600">{groupTotal.toLocaleString()} users</span>
                </div>
                <ul className="divide-y divide-neutral-100">
                  {g.roles.map((r) => {
                    const m = ROLE_META[r];
                    const n = counts.byRole[r] ?? 0;
                    const w = counts.waitingByRole[r] ?? 0;
                    return (
                      <li key={r} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${m.staff ? "bg-ink text-brand-400" : "bg-neutral-100 text-neutral-600"}`}>
                          <FontAwesomeIcon icon={ROLE_ICON[r]} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-ink">{m.label}</p>
                            {m.needsReview && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">Needs approval</span>}
                            {m.canList && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">Can post listings</span>}
                            {m.team && <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800 ring-1 ring-sky-200">Has team</span>}
                          </div>
                          <p className="mt-0.5 truncate text-[13px] text-neutral-500">
                            {m.examples ? `${m.examples} · ` : ""}Dashboard {m.home}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 sm:justify-end">
                          <div className="text-right">
                            <p className="text-lg font-bold leading-none text-ink">{n.toLocaleString()}</p>
                            <p className="mt-1 text-xs text-neutral-500">{w ? <span className="font-semibold text-brand-700">{w} waiting</span> : "users"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => goRole(r)}
                            disabled={!n}
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-300 px-3.5 text-sm font-semibold text-ink hover:bg-neutral-50 disabled:opacity-40"
                          >
                            View users
                            <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          <p className="text-[13px] text-neutral-500">
            Account types and what each one can do are set in <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[12px]">lib/auth/role-config.ts</code>. Only a super admin can change a person&apos;s account type.
          </p>
        </div>
      )}

      {reviewId && <AdminUserDrawer userId={reviewId} onClose={() => setReviewId(null)} onChanged={() => load(true)} />}

      {confirm && (
        <Modal
          title={
            confirm.type === "delete"
              ? "Delete this user?"
              : confirm.type === "suspend"
                ? confirm.user.status === "suspended"
                  ? "Reactivate this user?"
                  : "Suspend this user?"
                : confirm.user.status === "blocked"
                  ? "Unblock this user?"
                  : "Block this user?"
          }
          onClose={() => setConfirm(null)}
          footer={
            <>
              <button type="button" onClick={() => setConfirm(null)} className="h-10 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink hover:bg-neutral-100">
                Cancel
              </button>
              <button
                type="button"
                onClick={runConfirm}
                disabled={busy === "confirm"}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-60 ${
                  confirm.type === "delete" || (confirm.type === "block" && confirm.user.status !== "blocked")
                    ? "bg-red-600 hover:bg-red-700"
                    : confirm.type === "suspend" && confirm.user.status !== "suspended"
                      ? "bg-amber-500 hover:bg-amber-600"
                      : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {busy === "confirm" && <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" />}
                Confirm
              </button>
            </>
          }
        >
          <div className="mb-4 flex items-center gap-3 rounded-lg bg-neutral-50 px-3 py-2.5">
            <Avatar u={confirm.user} size="h-9 w-9" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{confirm.user.name}</p>
              <p className="truncate text-xs text-neutral-500">{confirm.user.email}</p>
            </div>
          </div>
          {confirm.type === "delete" && "This permanently removes the account and cannot be undone."}
          {confirm.type === "suspend" && (confirm.user.status === "suspended" ? "They will be able to sign in again." : "They cannot sign in until you reactivate them. Use this for a temporary hold.")}
          {confirm.type === "block" && (confirm.user.status === "blocked" ? "They will be able to sign in again." : "They cannot sign in. Use this for fraud or repeated rule breaking.")}
        </Modal>
      )}

      {roleEdit && (
        <Modal
          title="Change account type"
          onClose={() => setRoleEdit(null)}
          footer={
            <>
              <button type="button" onClick={() => setRoleEdit(null)} className="h-10 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink hover:bg-neutral-100">
                Cancel
              </button>
              <button
                type="button"
                onClick={saveRole}
                disabled={busy === "role" || roleEdit.role === roleEdit.user.role}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
              >
                {busy === "role" && <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" />}
                Save
              </button>
            </>
          }
        >
          <div className="mb-4 flex items-center gap-3 rounded-lg bg-neutral-50 px-3 py-2.5">
            <Avatar u={roleEdit.user} size="h-9 w-9" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{roleEdit.user.name}</p>
              <p className="truncate text-xs text-neutral-500">Now: {roleName(roleEdit.user.role)}</p>
            </div>
          </div>
          <label htmlFor="new-role" className="mb-1.5 block text-sm font-semibold text-neutral-800">
            New account type
          </label>
          <RoleSelect id="new-role" value={roleEdit.role} onChange={(v) => setRoleEdit((p) => (p ? { ...p, role: v } : p))} className="w-full" />
          <p className="mt-3 text-[13px] text-neutral-500">
            Their dashboard changes to the new type on next sign in. Profile questions that belong to the old type are kept but not shown.
            {(STAFF_ROLE_IDS as readonly string[]).includes(roleEdit.role) && (
              <span className="mt-2 block font-semibold text-amber-800">This gives them access to the admin area. Only do this for Season Marketing staff.</span>
            )}
          </p>
        </Modal>
      )}
    </DashPage>
  );
}