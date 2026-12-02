// FILE PATH: app/(dashboard)/dashboard/agent/listings/page.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faMagnifyingGlass,
  faEye,
  faPen,
  faTrashCan,
  faBuilding,
  faLocationDot,
  faArrowLeft,
  faXmark,
  faTriangleExclamation,
  faCircleInfo,
  faCircleCheck,
  faClock,
  faBan,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { formatPkr } from "@/lib/formatters/currency";

/* ============================================
   TYPES
   ============================================ */

type ListingStatus = "Active" | "Pending Review" | "Rejected" | "Other";

interface Listing {
  id: string;
  title: string;
  city: string;
  area: string;
  location: string;
  price: string;
  status: ListingStatus;
  rawStatus: string;
  rejectionReason?: string;
  views: number;
  image: string;
}

const RETURN_TO = "/dashboard/agent/listings";
const FALLBACK_IMAGE = "/images/house-1.jpg";

const statusTone: Record<ListingStatus, string> = {
  Active: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  "Pending Review": "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  Rejected: "bg-red-50 text-red-800 ring-1 ring-red-200",
  Other: "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200",
};

const statusDot: Record<ListingStatus, string> = {
  Active: "bg-emerald-500",
  "Pending Review": "bg-amber-500",
  Rejected: "bg-red-500",
  Other: "bg-neutral-400",
};

function mapStatus(raw: string): ListingStatus {
  if (raw === "approved") return "Active";
  if (raw === "pending") return "Pending Review";
  if (raw === "rejected") return "Rejected";
  return "Other";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toListing(p: any): Listing {
  const price = Number(p.price) || 0;
  const locationParts = [p.society, p.locality, p.location].filter(Boolean);
  return {
    id: String(p._id),
    title: String(p.title ?? "Untitled"),
    city: String(p.city ?? ""),
    area: String(p.area ?? ""),
    location: Array.from(new Set(locationParts)).join(", "),
    price: price ? `PKR ${formatPkr(price)}${p.purpose === "For Rent" ? " / month" : ""}` : "Price on request",
    status: mapStatus(p.status),
    rawStatus: String(p.status ?? ""),
    rejectionReason: p.rejectionReason,
    views: Number(p.views) || 0,
    image: Array.isArray(p.images) && p.images[0] ? p.images[0] : FALLBACK_IMAGE,
  };
}

/* ============================================
   PAGE
   ============================================ */

export default function AgentListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | ListingStatus>("All");

  const [viewTarget, setViewTarget] = useState<Listing | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/properties?status=all&limit=100&includeDummy=false", {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to load listings.");
      setListings((data.data.properties as unknown[]).map(toListing));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const counts = useMemo(
    () => ({
      All: listings.length,
      Active: listings.filter((l) => l.status === "Active").length,
      "Pending Review": listings.filter((l) => l.status === "Pending Review").length,
      Rejected: listings.filter((l) => l.status === "Rejected").length,
      Other: listings.filter((l) => l.status === "Other").length,
    }),
    [listings]
  );

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      if (filter !== "All" && l.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !l.title.toLowerCase().includes(q) &&
          !l.city.toLowerCase().includes(q) &&
          !l.location.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [listings, filter, search]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await fetch(`/api/properties/${deleteTarget.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.error ?? "Delete failed.");
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  const newHref = `/dashboard/listings/new?returnTo=${encodeURIComponent(RETURN_TO)}`;
  const editHref = (id: string) =>
    `/dashboard/listings/edit/${id}?returnTo=${encodeURIComponent(RETURN_TO)}`;

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Agent · My Listings
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-ink sm:text-4xl">
                My Listings
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-neutral-600">
                Manage all your active, pending, and rejected properties.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard/agent"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 text-sm font-bold text-ink transition hover:bg-neutral-50"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="h-4 w-4" />
                Back
              </Link>
              <Link
                href={newHref}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600"
              >
                <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
                Post New Listing
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* STATS */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Total Listings", value: counts.All, icon: faBuilding },
            { label: "Active", value: counts.Active, icon: faCircleCheck },
            { label: "Pending", value: counts["Pending Review"], icon: faClock },
            { label: "Rejected", value: counts.Rejected, icon: faBan },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-neutral-100 text-neutral-600">
                <FontAwesomeIcon icon={s.icon} className="h-4 w-4" />
              </span>
              <p className="mt-3 text-2xl font-black tracking-tight text-ink sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* FILTER BAR + GRID */}
        <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-neutral-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Filter listings by status">
              {(
                [
                  { key: "All" as const, label: "All" },
                  { key: "Active" as const, label: "Active" },
                  { key: "Pending Review" as const, label: "Pending" },
                  { key: "Rejected" as const, label: "Rejected" },
                ]
              ).map((t) => {
                const active = filter === t.key;
                return (
                  <button
                    key={t.key}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(t.key)}
                    className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-bold transition ${
                      active ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-ink"
                    }`}
                  >
                    {t.label}
                    <span
                      className={`rounded-sm px-1.5 py-0.5 text-[10px] font-black ${
                        active ? "bg-white/20 text-white" : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {counts[t.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, city, or area..."
                className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <FontAwesomeIcon icon={faSpinner} className="h-7 w-7 animate-spin text-brand-500" />
            </div>
          ) : loadError ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <p className="text-sm font-bold text-red-700">{loadError}</p>
              <button
                onClick={fetchListings}
                className="mt-4 inline-flex h-10 items-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink hover:bg-neutral-50"
              >
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <FontAwesomeIcon icon={faBuilding} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">
                {listings.length === 0 ? "No listings yet" : "No listings match your filter"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-neutral-500">
                {listings.length === 0
                  ? "Post your first property to start receiving enquiries."
                  : "Try adjusting your filters or search keyword."}
              </p>
              {filter !== "All" || search ? (
                <button
                  onClick={() => {
                    setFilter("All");
                    setSearch("");
                  }}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink transition hover:bg-neutral-50"
                >
                  Clear filters
                </button>
              ) : (
                <Link
                  href={newHref}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-bold text-white transition hover:bg-brand-600"
                >
                  <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
                  Post first listing
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((listing) => (
                <div
                  key={listing.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:border-neutral-300"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
                    <img
                      src={listing.image}
                      alt={listing.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span
                      className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ring-1 ${statusTone[listing.status]}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot[listing.status]}`} />
                      {listing.status === "Other" ? listing.rawStatus : listing.status}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-1 text-base font-bold text-ink group-hover:text-brand-600">
                      {listing.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-neutral-500">
                      <FontAwesomeIcon icon={faLocationDot} className="h-2.5 w-2.5 text-neutral-400" />
                      <span className="line-clamp-1 capitalize">
                        {listing.location || listing.city}
                        {listing.location && listing.city ? `, ${listing.city}` : ""}
                      </span>
                    </p>
                    <p className="mt-2 text-lg font-black tracking-tight text-ink">{listing.price}</p>

                    {listing.status === "Rejected" && listing.rejectionReason && (
                      <p className="mt-2 rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-800">
                        Reason: {listing.rejectionReason}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-600">
                        <FontAwesomeIcon icon={faEye} className="h-3 w-3 text-neutral-400" />
                        {listing.views} views
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setViewTarget(listing)}
                          aria-label={`View ${listing.title}`}
                          title="View details"
                          className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-ink"
                        >
                          <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={editHref(listing.id)}
                          aria-label={`Edit ${listing.title}`}
                          title="Edit listing"
                          className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-ink"
                        >
                          <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeleteTarget(listing);
                          }}
                          aria-label={`Delete ${listing.title}`}
                          title="Delete listing"
                          className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !loadError && filtered.length > 0 && (
            <div className="border-t border-neutral-200 bg-neutral-50/60 px-4 py-3 sm:px-5">
              <p className="text-xs font-medium text-neutral-600">
                Showing <span className="font-black text-ink">{filtered.length}</span> of{" "}
                <span className="font-black text-ink">{listings.length}</span> listings
                {filter !== "All" && (
                  <>
                    {" "}in <span className="font-bold text-ink">{filter}</span>
                  </>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500">
            <FontAwesomeIcon icon={faCircleInfo} className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Listing policy</p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">
              All new listings and every edit go through moderation before going live. Rejected
              listings show the reason on the card. Update prices and availability regularly to keep
              listings accurate.
            </p>
          </div>
        </div>
      </main>

      {/* VIEW MODAL */}
      {viewTarget && (
        <Modal
          onClose={() => setViewTarget(null)}
          title={viewTarget.title}
          subtitle={`${viewTarget.location || viewTarget.city}`}
        >
          <div className="space-y-4">
            <div className="h-40 w-full overflow-hidden rounded-lg bg-neutral-100">
              <img src={viewTarget.image} alt={viewTarget.title} className="h-full w-full object-cover" />
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Price", value: viewTarget.price },
                { label: "Status", value: viewTarget.status === "Other" ? viewTarget.rawStatus : viewTarget.status },
                { label: "City", value: viewTarget.city },
                { label: "Area", value: viewTarget.area || "Not specified" },
                { label: "Views", value: String(viewTarget.views) },
                { label: "Listing ID", value: `#${viewTarget.id.slice(-6)}` },
              ].map((row) => (
                <div key={row.label}>
                  <dt className="text-[10px] font-black uppercase tracking-wider text-neutral-500">{row.label}</dt>
                  <dd className="mt-1 text-sm font-bold capitalize text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setViewTarget(null)}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink transition hover:bg-neutral-100"
            >
              Close
            </button>
            {viewTarget.status === "Active" && (
              <Link
                href={`/properties/${viewTarget.id}`}
                target="_blank"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink transition hover:bg-neutral-100"
              >
                Open public page
              </Link>
            )}
            <Link
              href={editHref(viewTarget.id)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-bold text-white transition hover:bg-brand-600"
            >
              <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" />
              Edit listing
            </Link>
          </div>
        </Modal>
      )}

      {/* DELETE MODAL */}
      {deleteTarget && (
        <Modal onClose={() => !deleting && setDeleteTarget(null)} title="Delete this listing?" subtitle={deleteTarget.title}>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-bold text-red-900">This listing will be removed</p>
              <p className="mt-1 text-xs leading-relaxed text-red-800">
                The listing will disappear from the website and from your dashboard.
              </p>
            </div>
          </div>

          {deleteError && <p className="mt-3 text-sm font-medium text-red-600">{deleteError}</p>}

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink transition hover:bg-neutral-100 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDelete}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {deleting ? (
                <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
              )}
              Delete listing
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ============================================
   MODAL SHELL
   ============================================ */

function Modal({
  onClose,
  title,
  subtitle,
  children,
}: {
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:max-h-[90dvh] sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-6 py-4">
          <div className="min-w-0">
            <h3 className="text-lg font-black tracking-tight text-ink">{title}</h3>
            {subtitle && <p className="mt-1 line-clamp-1 text-xs font-medium text-neutral-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100"
          >
            <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}