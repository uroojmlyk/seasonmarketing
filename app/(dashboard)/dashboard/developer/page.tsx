// FILE PATH: app/(dashboard)/dashboard/developer/page.tsx   (REPLACE)
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faSpinner,
  faBuilding,
  faPen,
  faTrashCan,
  faLocationDot,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";

const MODERATION_TONE: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  rejected: "bg-red-50 text-red-700 ring-1 ring-red-200",
  paused: "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200",
};

const MODERATION_LABEL: Record<string, string> = {
  approved: "Live",
  pending: "Pending",
  rejected: "Rejected",
  paused: "Paused",
};

export default function DeveloperDashboardPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchProjects = async () => {
    setLoadError("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/projects?status=all", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to load projects.");
      setProjects(data.data.projects);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load projects.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
    setActionLoading(id);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.error ?? "Delete failed");
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
              My Projects
            </h1>
            <p className="mt-1 text-sm font-medium text-neutral-500">
              Manage your listings, track progress, and update inventory.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/listings/new?returnTo=/dashboard/developer"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink transition hover:bg-neutral-50"
            >
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Post property
            </Link>
            <Link
              href="/dashboard/developer/new"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-bold text-white transition hover:bg-brand-600"
            >
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Add project
            </Link>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-10 text-center">
            <FontAwesomeIcon icon={faCircleExclamation} className="h-8 w-8 text-red-500" />
            <p className="mt-3 text-sm font-bold text-red-700">{loadError}</p>
            <button
              onClick={fetchProjects}
              className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
              <FontAwesomeIcon icon={faBuilding} className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">No projects yet</h3>
            <p className="mt-1 text-sm font-medium text-neutral-500">
              New here? You can use your account without a project. Add one when you are ready to get enquiries.
            </p>
            <Link
              href="/dashboard/developer/new"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-bold text-white hover:bg-brand-600"
            >
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Add first project
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => {
              const sold = Number(p.soldUnits) || 0;
              const total = Number(p.totalUnits) || 0;
              const percentSold = total > 0 ? Math.round((sold / total) * 100) : 0;
              const cover = p.images?.[0];
              const mod = p.moderationStatus ?? "pending";

              return (
                <div
                  key={p._id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Image Area */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                    {cover ? (
                      <img
                        src={cover}
                        alt={p.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-300">
                        <FontAwesomeIcon icon={faBuilding} className="h-10 w-10" />
                      </div>
                    )}
                    {/* Status Badges */}
                    <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-2">
                      <span className="rounded bg-ink/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                        {p.status}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          MODERATION_TONE[mod] ?? "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        {MODERATION_LABEL[mod] ?? mod}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-1 text-base font-bold text-ink">{p.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                      <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />
                      <span className="line-clamp-1">{p.location}, {p.city}</span>
                    </p>
                    <p className="mt-2.5 text-sm font-black text-brand-600">
                      PKR {Number(p.startingPrice || 0).toLocaleString()}
                    </p>

                    {mod === "rejected" && p.rejectionReason && (
                      <p className="mt-2 rounded-md bg-red-50 px-2.5 py-1.5 text-[11px] font-medium leading-snug text-red-800">
                        <strong className="font-bold">Reason: </strong> {p.rejectionReason}
                      </p>
                    )}

                    {/* Progress */}
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-neutral-500">Units Sold</span>
                        <span className="text-ink">
                          {sold} <span className="text-neutral-400">/ {total}</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-brand-500 transition-all duration-500"
                          style={{ width: `${percentSold}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex border-t border-neutral-100">
                    <Link
                      href={`/dashboard/developer/edit/${p._id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-neutral-600 transition hover:bg-neutral-50 hover:text-ink"
                    >
                      <FontAwesomeIcon icon={faPen} className="h-3 w-3" /> Edit
                    </Link>
                    <div className="w-px bg-neutral-100" />
                    <button
                      onClick={() => handleDelete(p._id)}
                      disabled={actionLoading === p._id}
                      className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {actionLoading === p._id ? (
                        <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" />
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" /> Delete
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}