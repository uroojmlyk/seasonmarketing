"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { ApproveRejectModal } from "@/features/admin/components/ApproveRejectModal";
import { VerificationDocViewer } from "@/features/admin/components/VerificationDocViewer";

interface PropertyDetail {
  _id: string;
  title: string;
  description: string;
  price: number;
  purpose: string;
  category: string;
  type: string;
  city: string;
  province?: string;
  location: string;
  area: string;
  beds?: number;
  baths?: number;
  images: string[];
  amenities: string[];
  status: string;
  rejectionReason?: string;
  listingSource?: string;
  verificationDocuments?: Array<{ type: string; url: string }>;
  ownerId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    role: string;
    verificationStatus?: string;
  };
  createdAt: string;
}

export default function AdminListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<"approve" | "reject" | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/properties/${id}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? "Failed");
      setData(json.data.property);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (input: { status: string; reason?: string }) => {
    const res = await fetch(`/api/admin/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: input.status,
        rejectionReason: input.reason,
      }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error ?? "Failed");
    await load();
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error ?? "Listing not found"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/listings"
        className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{data.title}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {data.location}, {data.city}
            {data.province && `, ${data.province}`}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusBadge status={data.status} />
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize text-gray-700">
              {data.listingSource ?? "owner"}
            </span>
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
              {data.purpose}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setModalMode("approve")}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Approve
          </button>
          <button
            onClick={() => setModalMode("reject")}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Reject
          </button>
        </div>
      </div>

      {data.rejectionReason && data.status === "rejected" && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-medium">Rejection reason:</p>
          <p className="mt-1">{data.rejectionReason}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: property info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Images */}
          {data.images && data.images.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="grid grid-cols-2 gap-1 md:grid-cols-3">
                {data.images.map((url, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={url}
                    alt={`${data.title} ${i + 1}`}
                    className="h-48 w-full object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Key facts */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-base font-semibold text-gray-900">
              Key facts
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-gray-500">Price</dt>
                <dd className="mt-1 font-semibold text-gray-900">
                  PKR {data.price.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Area</dt>
                <dd className="mt-1 font-medium text-gray-900">{data.area}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Category</dt>
                <dd className="mt-1 font-medium capitalize text-gray-900">
                  {data.category} · {data.type}
                </dd>
              </div>
              {data.beds !== undefined && (
                <div>
                  <dt className="text-gray-500">Beds</dt>
                  <dd className="mt-1 font-medium text-gray-900">{data.beds}</dd>
                </div>
              )}
              {data.baths !== undefined && (
                <div>
                  <dt className="text-gray-500">Baths</dt>
                  <dd className="mt-1 font-medium text-gray-900">
                    {data.baths}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Description */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-base font-semibold text-gray-900">
              Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm text-gray-700">
              {data.description}
            </p>
          </div>

          {/* Amenities */}
          {data.amenities && data.amenities.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-base font-semibold text-gray-900">
                Amenities
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.amenities.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Verification docs */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-base font-semibold text-gray-900">
              Verification documents
            </h2>
            <div className="mt-4">
              <VerificationDocViewer
                documents={data.verificationDocuments ?? []}
              />
            </div>
          </div>
        </div>

        {/* Right: owner */}
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-base font-semibold text-gray-900">Owner</h2>
            <div className="mt-3 space-y-2 text-sm">
              <p className="font-medium text-gray-900">
                {data.ownerId?.name ?? "—"}
              </p>
              {data.ownerId?.email && (
                <p className="text-gray-600">{data.ownerId.email}</p>
              )}
              {data.ownerId?.phone && (
                <p className="text-gray-600">{data.ownerId.phone}</p>
              )}
              <p className="text-xs capitalize text-gray-500">
                Role: {data.ownerId?.role?.replace("_", " ")}
              </p>
              {data.ownerId?.verificationStatus && (
                <StatusBadge status={data.ownerId.verificationStatus} />
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm">
            <p className="text-gray-500">
              Created:{" "}
              <span className="text-gray-900">
                {new Date(data.createdAt).toLocaleString()}
              </span>
            </p>
            <a
              href={`/properties/${data._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
            >
              View public listing
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <ApproveRejectModal
        open={modalMode !== null}
        title={modalMode === "approve" ? "Approve listing?" : "Reject listing?"}
        description={data.title}
        mode={modalMode ?? "approve"}
        onClose={() => setModalMode(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}