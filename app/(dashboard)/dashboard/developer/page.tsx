// FILE PATH: app/(dashboard)/dashboard/developer/page.tsx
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
} from "@fortawesome/free-solid-svg-icons";

const MODERATION_TONE: Record<string, string> = {
  approved: "bg-emerald-500",
  pending: "bg-amber-500",
  rejected: "bg-red-500",
  paused: "bg-neutral-500",
};

const MODERATION_LABEL: Record<string, string> = {
  approved: "Live",
  pending: "Pending review",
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
    if (!confirm("Are you sure you want to delete this project?")) return;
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
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-black text-ink">Developer Dashboard</h1>
            <p className="mt-1 text-sm text-neutral-500">Manage your projects and unit inventory.</p>
          </div>
          <Link
            href="/dashboard/developer/new"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
            Add New Project
          </Link>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm font-bold text-red-700">{loadError}</p>
            <button
              onClick={() => {
                setIsLoading(true);
                fetchProjects();
              }}
              className="mt-4 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-neutral-50"
            >
              Try again
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
              <FontAwesomeIcon icon={faBuilding} className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">No projects yet</h3>
            <p className="mt-1 text-sm text-neutral-500">Add your first project to start receiving enquiries.</p>
            <Link
              href="/dashboard/developer/new"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-bold text-white hover:bg-brand-600"
            >
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Add first project
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => {
              const sold = Number(p.soldUnits) || 0;
              const total = Number(p.totalUnits) || 0;
              const percentSold = total > 0 ? Math.round((sold / total) * 100) : 0;
              const cover = p.images?.[0];
              const mod = p.moderationStatus ?? "pending";
              return (
                <div
                  key={p._id}
                  className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-[4/3] bg-neutral-200">
                    {cover ? (
                      <img src={cover} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-400">
                        <FontAwesomeIcon icon={faBuilding} className="h-10 w-10" />
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded bg-ink px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      {p.status}
                    </span>
                    <span
                      className={`absolute right-2 top-2 rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
                        MODERATION_TONE[mod] ?? "bg-neutral-500"
                      }`}
                    >
                      {MODERATION_LABEL[mod] ?? mod}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-lg font-bold text-ink">{p.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                      <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" /> {p.location}, {p.city}
                    </p>
                    <p className="mt-2 text-sm font-black text-brand-600">
                      Starting: PKR {Number(p.startingPrice || 0).toLocaleString()}
                    </p>

                    {mod === "rejected" && p.rejectionReason && (
                      <p className="mt-2 rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-800">
                        Reason: {p.rejectionReason}
                      </p>
                    )}

                    <div className="mt-3 border-t border-neutral-100 pt-3">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-neutral-500">Units Sold</span>
                        <span className="text-ink">
                          {sold} / {total}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-neutral-100">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${percentSold}%` }} />
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/dashboard/developer/edit/${p._id}`}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-neutral-100 py-1.5 text-xs font-bold text-ink hover:bg-neutral-200"
                      >
                        <FontAwesomeIcon icon={faPen} className="h-3 w-3" /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(p._id)}
                        disabled={actionLoading === p._id}
                        aria-label={`Delete ${p.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        {actionLoading === p._id ? (
                          <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" />
                        ) : (
                          <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                        )}
                      </button>
                    </div>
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