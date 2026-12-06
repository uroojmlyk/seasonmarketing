// FILE PATH: app/(dashboard)/dashboard/admin/projects/page.tsx   (NEW LOCATION)
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DataTable, type Column } from "@/features/admin/components/DataTable";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { FilterBar } from "@/features/admin/components/FilterBar";
import { ApproveRejectModal } from "@/features/admin/components/ApproveRejectModal";
import { CITIES } from "@/lib/constants/dropdowns";

interface AdminProject {
  _id: string;
  name: string;
  city: string;
  status: string;
  moderationStatus: string;
  totalUnits: number;
  soldUnits: number;
  startingPrice: number;
  createdAt: string;
  developerId?: { name?: string; email?: string } | null;
}

interface ApiResponse {
  projects: AdminProject[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  pendingCount: number;
}

function formatPkr(n: number) {
  if (!n) return "—";
  if (n >= 10000000) return `${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `${(n / 100000).toFixed(2)} Lakh`;
  return n.toLocaleString("en-PK");
}

export default function AdminProjectsPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState("pending");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const [modalProject, setModalProject] = useState<AdminProject | null>(null);
  const [modalMode, setModalMode] = useState<"approve" | "reject">("approve");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("status", status);
      if (city) params.set("city", city);
      if (q) params.set("q", q);
      params.set("page", String(page));
      params.set("limit", "20");

      const res = await fetch(`/api/admin/projects?${params.toString()}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? "Failed");
      setData(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [status, city, q, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleConfirm = async (input: { status: string; reason?: string }) => {
    if (!modalProject) return;
    const res = await fetch(`/api/admin/projects/${modalProject._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        moderationStatus: input.status,
        rejectionReason: input.reason,
      }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error ?? "Failed");
    await fetchData();
  };

  const columns: Column<AdminProject>[] = useMemo(
    () => [
      {
        key: "name",
        header: "Project",
        render: (row) => (
          <div className="min-w-0 max-w-xs">
            <p className="truncate font-semibold text-ink">{row.name}</p>
            <p className="truncate text-[11px] font-medium uppercase tracking-wide text-neutral-500">
              {row.city}
            </p>
          </div>
        ),
      },
      {
        key: "developer",
        header: "Developer",
        render: (row) => (
          <span className="text-[13px] font-medium text-neutral-700">
            {row.developerId?.name ?? "—"}
          </span>
        ),
      },
      {
        key: "units",
        header: "Units",
        align: "center",
        render: (row) => (
          <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-[12px] font-bold text-neutral-700">
            {row.soldUnits}/{row.totalUnits}
          </span>
        ),
      },
      {
        key: "price",
        header: "Starting",
        align: "right",
        render: (row) => (
          <span className="text-[13px] font-bold text-ink">
            PKR {formatPkr(row.startingPrice)}
          </span>
        ),
      },
      {
        key: "moderation",
        header: "Moderation",
        render: (row) => <StatusBadge status={row.moderationStatus} />,
      },
      {
        key: "actions",
        header: "Actions",
        align: "right",
        render: (row) => (
          <div className="flex justify-end gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setModalProject(row);
                setModalMode("approve");
              }}
              className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              Approve
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setModalProject(row);
                setModalMode("reject");
              }}
              className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 transition-colors hover:bg-red-100"
            >
              Reject
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
        <div>
          <h1 className="text-xl font-black tracking-tight text-ink">Projects</h1>
          <p className="text-[13px] font-medium text-neutral-500">
            Review developer-submitted projects.
          </p>
        </div>
        {data && data.pendingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {data.pendingCount} pending
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-neutral-200 bg-white p-2 shadow-sm">
        <FilterBar
          searchValue={q}
          searchPlaceholder="Search by project name…"
          onSearchChange={(v) => {
            setQ(v);
            setPage(1);
          }}
          filters={[
            {
              key: "status",
              label: "Status",
              value: status,
              onChange: (v) => {
                setStatus(v);
                setPage(1);
              },
              options: [
                { value: "pending", label: "Pending" },
                { value: "approved", label: "Approved" },
                { value: "rejected", label: "Rejected" },
                { value: "paused", label: "Paused" },
                { value: "all", label: "All" },
              ],
            },
            {
              key: "city",
              label: "City",
              value: city,
              onChange: (v) => {
                setCity(v);
                setPage(1);
              },
              options: [
                { value: "", label: "All cities" },
                ...CITIES.map((c) => ({ value: c.value, label: c.label })),
              ],
            },
          ]}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <DataTable
        columns={columns}
        rows={data?.projects ?? []}
        keyField={(r) => r._id}
        loading={loading}
        emptyMessage="No projects found for these filters."
      />

      {/* Pagination */}
      {data && data.pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-neutral-600">
          <span className="font-medium">
            Page <span className="font-bold text-ink">{data.pagination.page}</span> of{" "}
            <span className="font-bold text-ink">{data.pagination.totalPages}</span>{" "}
            <span className="text-neutral-400">
              ({data.pagination.total} total)
            </span>
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              onClick={() =>
                setPage((p) => Math.min(data.pagination.totalPages, p + 1))
              }
              disabled={page >= data.pagination.totalPages}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Approve/Reject Modal */}
      <ApproveRejectModal
        open={modalProject !== null}
        title={
          modalMode === "approve" ? "Approve project?" : "Reject project?"
        }
        description={modalProject?.name}
        mode={modalMode}
        onClose={() => setModalProject(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}