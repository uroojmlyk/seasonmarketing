// FILE PATH: features/properties/components/VerificationUpload.tsx   (REPLACE)
"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCloudUploadAlt,
  faXmark,
  faFileAlt,
  faImage,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";

export interface UploadedDoc {
  type: string;
  url: string;
  uploadedAt?: string;
}

const DOC_TYPES = [
  { value: "cnic_front", label: "CNIC (Front)" },
  { value: "cnic_back", label: "CNIC (Back)" },
  { value: "ownership_proof", label: "Ownership Proof" },
  { value: "allotment_letter", label: "Allotment Letter" },
  { value: "authority_letter", label: "Authority Letter" },
  { value: "agency_license", label: "Agency License" },
  { value: "company_registration", label: "Company Registration" },
  { value: "ntn_certificate", label: "NTN Certificate" },
];

interface VerificationUploadProps {
  documents: UploadedDoc[];
  onChange: (docs: UploadedDoc[]) => void;
  disabled?: boolean;
  max?: number;
}

export default function VerificationUpload({
  documents,
  onChange,
  disabled,
  max = 8,
}: VerificationUploadProps) {
  const [selectedType, setSelectedType] = useState("cnic_front");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    if (documents.length + files.length > max) {
      setError(`Max ${max} documents allowed.`);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error ?? "Upload failed");
      }

      const urls: string[] = json.data.urls;
      const newDocs: UploadedDoc[] = urls.map((url) => ({
        type: selectedType,
        url,
        uploadedAt: new Date().toISOString(),
      }));

      onChange([...documents, ...newDocs]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = ""; // reset file input
    }
  };

  const remove = (idx: number) => {
    onChange(documents.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        <p className="font-medium">Verification required</p>
        <p className="mt-1">
          Upload your CNIC and ownership documents to verify this listing. Only our admin team can see them.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          disabled={disabled || uploading}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          {DOC_TYPES.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>

        <label
          className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed px-4 py-2 text-sm font-medium transition ${
            disabled || uploading || documents.length >= max
              ? "cursor-not-allowed border-neutral-200 text-neutral-400"
              : "border-brand-300 text-brand-600 hover:border-brand-500 hover:bg-brand-50"
          }`}
        >
          {uploading ? (
            <>
              <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <FontAwesomeIcon icon={faCloudUploadAlt} className="h-4 w-4" />
              Upload Document
            </>
          )}
          <input
            type="file"
            accept="image/*,application/pdf"
            multiple
            disabled={disabled || uploading || documents.length >= max}
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {documents.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {documents.map((doc, idx) => {
            const label = DOC_TYPES.find((d) => d.value === doc.type)?.label ?? doc.type;
            const isImg = /\.(jpg|jpeg|png|webp|avif|gif)(\?|$)/i.test(doc.url) || doc.url.includes("/image/upload/");
            return (
              <div
                key={`${doc.url}-${idx}`}
                className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-2"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
                  <FontAwesomeIcon
                    icon={isImg ? faImage : faFileAlt}
                    className="h-4 w-4 text-neutral-500"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-ink">{label}</p>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-[10px] text-blue-600 hover:underline"
                  >
                    View
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  disabled={disabled}
                  className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-red-600"
                  aria-label="Remove document"
                >
                  <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}