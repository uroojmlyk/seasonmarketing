"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DataTable, type Column } from "@/features/admin/components/DataTable";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { FilterBar } from "@/features/admin/components/FilterBar";
import { ApproveRejectModal } from "@/features/admin/components/ApproveRejectModal";
import { VerificationDocViewer } from "@/features/admin/components/VerificationDocViewer";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
  verificationStatus: string;
  verificationDocuments?: Array<{ type: string; url: string }>;
  cnic?: string;
  ntn?: string;
  licenseNumber?: string;
  createdAt: string;
}

interface ApiResponse {
  users: AdminUser[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  verificationPendingCount: number;
}

export default function AdminVerificationsPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [verification, setVerification] = useState("pending");
  const [role, setRole] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
  const [modalUser, setModalUser] = useState<AdminUser | null>(null);
  const [modalMode, setModalMode] = useState<"approve" | "reject">("approve");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (verification) params.set("verification", verification);
      if (role) params.set("role", role);
      if (q) params.set("q", q);
      params.set("page", String(page));
      params.set("limit", "20");

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? "Failed");
      setData(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [verification, role, q, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleConfirm = async (input: { status: string; reason?: string }) => {
    if (!modalUser) return;
    const res = await fetch(`/api/admin/users/${modalUser._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify",
        status: input.status,
        rejectionReason: input.reason,
      }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error ?? "Failed");
    await fetchData();
  };

  const columns: Column<AdminUser>[] = useMemo(
    () => [
      {
        key: "name",
        header: "User",
        render: (row) => (
          <button
            onClick={() => setDetailUser(row)}
            className="text-left"
          >
            <p className="font-medium text-gray-900 hover:underline">
              {row.name}
            </p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </button>
        ),
      },
      {
        key: "role",
        header: "Role",
        render: (row) => (
          <span className="text-xs capitalize text-gray-700">
            {row.role.replace("_", " ")}
          </span>
        ),
      },
      {
        key: "docs",
        header: "Documents",
        align: "center",
        render: (row) => (
          <span className="text-xs text-gray-600">
            {row.verificationDocuments?.length ?? 0}
          </span>
        ),
      },
      {
        key: "verification",
        header: "Verification",
        render: (row) => <StatusBadge status={row.verificationStatus} />,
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
                setModalUser(row);
                setModalMode("approve");
              }}
              className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
            >
              Verify
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setModalUser(row);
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
        <h1 className="text-2xl font-semibold text-gray-900">
          Verifications
        </h1>
        <p className="text-sm text-gray-500">
          Review identity and business documents for agents, agencies, and developers.
          {data && data.verificationPendingCount > 0 && (
            <span className="ml-2 font-medium text-amber-700">
              {data.verificationPendingCount} pending
            </span>
          )}
        </p>
      </div>

      <FilterBar
        searchValue={q}
        searchPlaceholder="Search by name, email..."
        onSearchChange={(v) => {
          setQ(v);
          setPage(1);
        }}
        filters={[
          {
            key: "verification",
            label: "Verification",
            value: verification,
            onChange: (v) => {
              setVerification(v);
              setPage(1);
            },
            options: [
              { value: "pending", label: "Pending" },
              { value: "verified", label: "Verified" },
              { value: "rejected", label: "Rejected" },
              { value: "unverified", label: "Unverified" },
              { value: "", label: "All" },
            ],
          },
          {
            key: "role",
            label: "Role",
            value: role,
            onChange: (v) => {
              setRole(v);
              setPage(1);
            },
            options: [
              { value: "", label: "All roles" },
              { value: "agent", label: "Agent" },
              { value: "agency_admin", label: "Agency admin" },
              { value: "developer", label: "Developer" },
              { value: "owner", label: "Owner" },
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
        rows={data?.users ?? []}
        keyField={(r) => r._id}
        loading={loading}
        emptyMessage="No users found for these filters."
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

      {/* Detail drawer */}
      {detailUser && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
          onClick={() => setDetailUser(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {detailUser.name}
                </h2>
                <p className="text-sm text-gray-500">{detailUser.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <StatusBadge status={detailUser.verificationStatus} />
                  <span className="text-xs capitalize text-gray-600">
                    {detailUser.role.replace("_", " ")}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setDetailUser(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {detailUser.phone && (
                <div>
                  <dt className="text-gray-500">Phone</dt>
                  <dd className="font-medium text-gray-900">
                    {detailUser.phone}
                  </dd>
                </div>
              )}
              {detailUser.cnic && (
                <div>
                  <dt className="text-gray-500">CNIC</dt>
                  <dd className="font-medium text-gray-900">
                    {detailUser.cnic}
                  </dd>
                </div>
              )}
              {detailUser.ntn && (
                <div>
                  <dt className="text-gray-500">NTN</dt>
                  <dd className="font-medium text-gray-900">
                    {detailUser.ntn}
                  </dd>
                </div>
              )}
              {detailUser.licenseNumber && (
                <div>
                  <dt className="text-gray-500">License</dt>
                  <dd className="font-medium text-gray-900">
                    {detailUser.licenseNumber}
                  </dd>
                </div>
              )}
            </dl>

            <h3 className="mt-6 text-sm font-semibold text-gray-900">
              Verification documents
            </h3>
            <div className="mt-3">
              <VerificationDocViewer
                documents={detailUser.verificationDocuments ?? []}
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setDetailUser(null);
                  setModalUser(detailUser);
                  setModalMode("reject");
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Reject
              </button>
              <button
                onClick={() => {
                  setDetailUser(null);
                  setModalUser(detailUser);
                  setModalMode("approve");
                }}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}

      <ApproveRejectModal
        open={modalUser !== null}
        title={
          modalMode === "approve" ? "Verify user?" : "Reject verification?"
        }
        description={modalUser?.name}
        mode={modalMode}
        onClose={() => setModalUser(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}