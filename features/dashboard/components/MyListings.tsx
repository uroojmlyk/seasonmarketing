// FILE PATH: features/dashboard/components/MyListings.tsx   (NEW)
// "My listings": har us role ke liye jo property post kar sakta hai (agency ko apne agents ki listings bhi).
// Seedhi list: tasveer, naam, qeemat, haalat, aur 3 kaam (dekho, badlo, mitao).
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { Alert } from "@/features/auth/components/AuthUI";
import { DashPage, EmptyState, ErrorBlock, LoadingBlock, PageHeader, PrimaryLink } from "@/features/dashboard/components/DashUI";
import { formatPkr } from "@/lib/formatters/currency";

const NEW = "/dashboard/listings/new";
const STATUS: Record<string, { label: string; cls: string }> = {
  approved: { label: "Live on website", cls: "text-emerald-800" },
  pending: { label: "Our team is checking", cls: "text-amber-800" },
  rejected: { label: "Needs changes", cls: "text-red-700" },
  paused: { label: "Paused", cls: "text-neutral-700" },
  sold: { label: "Sold", cls: "text-neutral-700" },
  rented: { label: "Rented", cls: "text-neutral-700" },
  expired: { label: "Expired", cls: "text-neutral-700" },
};
const TABS = [
  { id: "all", label: "All" },
  { id: "approved", label: "Live" },
  { id: "pending", label: "Checking" },
  { id: "rejected", label: "Needs changes" },
];

export default function MyListings() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [submitted, setSubmitted] = useState(false);
  const [asking, setAsking] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("submitted") !== "1") return;
    setSubmitted(true);
    url.searchParams.delete("submitted");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/properties?scope=mine&status=all&limit=100&includeDummy=false", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not load your listings.");
      setItems(json.data.properties ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your listings.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not delete the listing.");
      setItems((p) => p.filter((x) => x._id !== id));
      setAsking("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the listing.");
    } finally {
      setDeleting(false);
    }
  };

  const shown = items.filter((p) => tab === "all" || p.status === tab);
  const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-lg border-[1.5px] border-neutral-400 bg-white px-4 text-[14.5px] font-bold text-ink transition-colors";

  return (
    <DashPage>
      <PageHeader
        title="My listings"
        description="All properties you have posted."
        actions={
          <PrimaryLink href={NEW} icon={faPlus}>
            Post property
          </PrimaryLink>
        }
      />

      {submitted && (
        <Alert tone="success">
          <span className="font-bold">Your listing has been sent.</span> Our team will check it. After approval it will show here as &ldquo;Live on website&rdquo;.
        </Alert>
      )}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div role="group" aria-label="Filter listings" className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-3 [scrollbar-width:none]">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 border-b-[3px] px-3 py-3.5 text-[15px] font-bold transition-colors ${tab === t.id ? "border-brand-500 text-ink" : "border-transparent text-neutral-600 hover:text-brand-700"}`}
            >
              {t.label} <span className="font-semibold text-neutral-500">{t.id === "all" ? items.length : items.filter((p) => p.status === t.id).length}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingBlock label="Loading your listings" />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : shown.length === 0 ? (
          <EmptyState
            title={items.length ? "Nothing here" : "You have not posted any property yet"}
            text={items.length ? undefined : "Keep 3 photos, 1 video and your papers ready, then press the button."}
            action={
              items.length ? undefined : (
                <PrimaryLink href={NEW} icon={faPlus}>
                  Post property
                </PrimaryLink>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-neutral-200">
            {shown.map((p) => {
              const s = STATUS[p.status] ?? { label: p.status, cls: "text-neutral-700" };
              return (
                <li key={p._id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images?.[0] || "/images/house-1.jpg"} alt="" className="h-44 w-full shrink-0 rounded-lg object-cover sm:h-24 sm:w-36" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[16.5px] font-bold leading-snug text-ink">
                      {p.status === "approved" ? (
                        <Link href={`/properties/${p.slug ?? p._id}`} className="hover:text-brand-700 hover:underline">
                          {p.title}
                        </Link>
                      ) : (
                        p.title
                      )}
                    </p>
                    <p className="mt-1 text-[15px] text-neutral-700">
                      <strong className="font-bold text-ink">PKR {formatPkr(Number(p.price) || 0)}</strong>
                      {p.purpose === "For Rent" ? " per month" : ""}, <span className="capitalize">{String(p.city ?? "").replace(/-/g, " ")}</span>
                    </p>
                    <p className={`mt-1 text-[14.5px] font-bold ${s.cls}`}>
                      {s.label}
                      {p.status === "approved" && <span className="font-medium text-neutral-600"> ({p.views ?? 0} views)</span>}
                    </p>
                    {p.status === "rejected" && p.rejectionReason && <p className="mt-1 text-[14.5px] text-red-800">Reason: {p.rejectionReason}</p>}
                  </div>
                  {asking === p._id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-full text-[14.5px] font-bold text-ink sm:w-auto">Delete this listing?</span>
                      <button type="button" disabled={deleting} onClick={() => remove(p._id)} className="h-11 rounded-lg bg-red-600 px-4 text-[14.5px] font-bold text-white hover:bg-red-700 disabled:opacity-60">
                        {deleting ? "Deleting" : "Yes, delete"}
                      </button>
                      <button type="button" onClick={() => setAsking("")} className={`${btn} hover:border-ink`}>
                        No
                      </button>
                    </div>
                  ) : (
                    <div className="flex shrink-0 gap-2">
                      <Link href={`/dashboard/listings/edit/${p._id}?returnTo=/dashboard/listings`} className={`${btn} flex-1 hover:border-brand-500 hover:text-brand-700`}>
                        <FontAwesomeIcon icon={faPen} className="!h-3.5" /> Edit
                      </Link>
                      <button type="button" aria-label={`Delete ${p.title}`} onClick={() => setAsking(p._id)} className={`${btn} hover:border-red-600 hover:text-red-700`}>
                        <FontAwesomeIcon icon={faTrashCan} className="!h-3.5" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </DashPage>
  );
}