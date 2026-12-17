// FILE PATH: app/(dashboard)/dashboard/owner/page.tsx   (REPLACE)
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "@/features/auth/components/AuthUI";
import Link from "next/link";
import MemberSummary from "@/features/dashboard/components/MemberSummary";
import { faBan, faCircleCheck, faClock, faHouse, faPlus } from "@fortawesome/free-solid-svg-icons";
import { formatPkr } from "@/lib/formatters/currency";
import {
  DashPage,
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  PageHeader,
  Panel,
  PrimaryLink,
  SecondaryLink,
  StatCard,
  StatGrid,
  StatusPill,
} from "@/features/dashboard/components/DashUI";

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function OwnerDashboardPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Listing form se wapas aaye (?submitted=1) to confirmation dikhao, phir URL saaf
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("submitted") === "1") {
      setSubmitted(true);
      url.searchParams.delete("submitted");
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/properties?status=all&limit=100&includeDummy=false", { cache: "no-store" });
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

  const counts = useMemo(
    () => ({
      total: items.length,
      live: items.filter((p) => p.status === "approved").length,
      pending: items.filter((p) => p.status === "pending").length,
      rejected: items.filter((p) => p.status === "rejected").length,
    }),
    [items]
  );

  return (
    <DashPage>
      <PageHeader
        title="Owner dashboard"
        description="Your properties and their review status."
        actions={
          <>
            <SecondaryLink href="/dashboard/my-listings">All listings</SecondaryLink>
            <PrimaryLink href="/dashboard/listings/new?returnTo=/dashboard/owner" icon={faPlus}>
              Post listing
            </PrimaryLink>
          </>
        }
      />

      <MemberSummary />

      {submitted && (
        <Alert tone="success">
          <span className="font-semibold">Listing sent for review.</span> Our team usually checks new listings within 24 hours. You will see it as Live here once approved.
        </Alert>
      )}

      <StatGrid>
        <StatCard label="Total listings" value={counts.total} icon={faHouse} />
        <StatCard label="Live" value={counts.live} icon={faCircleCheck} />
        <StatCard label="Pending review" value={counts.pending} icon={faClock} />
        <StatCard label="Rejected" value={counts.rejected} icon={faBan} />
      </StatGrid>

      <Panel title="Recent listings" flush action={<Link href="/dashboard/my-listings" className="text-sm font-bold text-brand-700 hover:underline">View all</Link>}>
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No listings yet"
            text="Post your first property to start receiving enquiries."
            action={<PrimaryLink href="/dashboard/listings/new?returnTo=/dashboard/owner" icon={faPlus}>Post listing</PrimaryLink>}
          />
        ) : (
          <ul className="divide-y divide-neutral-100">
            {items.slice(0, 6).map((p) => (
              <li key={p._id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{p.title}</p>
                  <p className="truncate text-xs font-medium text-neutral-500">
                    {[p.society ?? p.locality ?? p.location, p.city].filter(Boolean).join(", ")}
                    {p.price ? ` · PKR ${formatPkr(Number(p.price))}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusPill status={p.status} />
                  <Link
                    href={`/dashboard/listings/edit/${p._id}?returnTo=/dashboard/owner`}
                    className="hidden text-sm font-bold text-brand-700 hover:underline sm:inline"
                  >
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </DashPage>
  );
}