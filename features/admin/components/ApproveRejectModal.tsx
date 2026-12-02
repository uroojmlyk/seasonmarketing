"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface ApproveRejectModalProps {
  open: boolean;
  title: string;
  description?: string;
  mode: "approve" | "reject" | "status";
  statusOptions?: { value: string; label: string }[];
  onClose: () => void;
  onConfirm: (data: { status: string; reason?: string }) => Promise<void>;
}

export function ApproveRejectModal({
  open,
  title,
  description,
  mode,
  statusOptions,
  onClose,
  onConfirm,
}: ApproveRejectModalProps) {
  const [reason, setReason] = useState("");
  const [selectedStatus, setSelectedStatus] = useState(
    mode === "approve" ? "approved" : mode === "reject" ? "rejected" : statusOptions?.[0]?.value ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleConfirm = async () => {
    setError(null);

    if ((mode === "reject" || selectedStatus === "rejected") && !reason.trim()) {
      setError("Reason is required when rejecting.");
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm({
        status: selectedStatus,
        reason: reason.trim() || undefined,
      });
      setReason("");
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            {description && (
              <p className="mt-1 text-sm text-gray-500">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "status" && statusOptions && (
          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {(mode === "reject" || selectedStatus === "rejected") && (
          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Rejection Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Explain why this is being rejected..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
            />
            <p className="mt-1 text-xs text-gray-400">{reason.length}/500</p>
          </div>
        )}

        {error && (
          <p className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}