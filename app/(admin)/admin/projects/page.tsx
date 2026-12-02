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
            <p className="truncate font-medium text-gray-900">{row.name}</p>
            <p className="truncate text-xs text-gray-500">{row.city}</p>
          </div>
        ),
      },
      {
        key: "developer",
        header: "Developer",
        render: (row) => (
          <span className="text-sm text-gray-700">
            {row.developerId?.name ?? "—"}
          </span>
        ),
      },
      {
        key: "units",
        header: "Units",
        render: (row) => (
          <span className="text-sm text-gray-700">
            {row.soldUnits}/{row.totalUnits}
          </span>
        ),
      },
      {
        key: "price",
        header: "Starting",
        align: "right",
        render: (row) => (
          <span className="text-sm font-medium text-gray-900">
            PKR {row.startingPrice.toLocaleString()}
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
          <div className="flex justify-end gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setModalProject(row);
                setModalMode("approve");
              }}
              className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
            >
              Approve
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setModalProject(row);
                setModalMode("reject");
              }}
              className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
        <p className="text-sm text-gray-500">
          Review developer-submitted projects.
          {data && data.pendingCount > 0 && (
            <span className="ml-2 font-medium text-amber-700">
              {data.pendingCount} pending
            </span>
          )}
        </p>
      </div>

      <FilterBar
        searchValue={q}
        searchPlaceholder="Search by project name..."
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

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={data?.projects ?? []}
        keyField={(r) => r._id}
        loading={loading}
        emptyMessage="No projects found for these filters."
      />

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            Page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() =>
                setPage((p) => Math.min(data.pagination.totalPages, p + 1))
              }
              disabled={page >= data.pagination.totalPages}
              className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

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