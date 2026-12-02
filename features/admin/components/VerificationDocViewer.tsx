"use client";

import { FileText, Image as ImageIcon, ExternalLink } from "lucide-react";

export interface VerificationDoc {
  type: string;
  url: string;
  uploadedAt?: string;
}

interface VerificationDocViewerProps {
  documents: VerificationDoc[];
  labels?: Record<string, string>;
}

const DEFAULT_LABELS: Record<string, string> = {
  cnic_front: "CNIC (Front)",
  cnic_back: "CNIC (Back)",
  ownership_proof: "Ownership Proof",
  allotment_letter: "Allotment Letter",
  authority_letter: "Authority Letter",
  agency_license: "Agency License",
  company_registration: "Company Registration",
  ntn_certificate: "NTN Certificate",
};

function isImage(url: string) {
  return /\.(jpg|jpeg|png|webp|avif|gif)(\?|$)/i.test(url) ||
    url.includes("/image/upload/");
}

function isPdf(url: string) {
  return /\.pdf(\?|$)/i.test(url) || url.includes("/raw/upload/");
}

export function VerificationDocViewer({
  documents,
  labels = DEFAULT_LABELS,
}: VerificationDocViewerProps) {
  if (!documents || documents.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-500">No verification documents submitted.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {documents.map((doc, idx) => {
        const label = labels[doc.type] ?? doc.type;
        const isImg = isImage(doc.url);
        const isPdfFile = isPdf(doc.url);

        return (
          <div
            key={`${doc.type}-${idx}`}
            className="overflow-hidden rounded-lg border border-gray-200 bg-white"
          >
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-3 py-2">
              <div className="flex items-center gap-2">
                {isImg ? (
                  <ImageIcon className="h-4 w-4 text-gray-500" />
                ) : (
                  <FileText className="h-4 w-4 text-gray-500" />
                )}
                <span className="text-xs font-medium text-gray-700">
                  {label}
                </span>
              </div>
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-gray-900"
                aria-label="Open in new tab"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>

            {isImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={doc.url}
                alt={label}
                className="h-48 w-full object-cover"
                loading="lazy"
              />
            ) : isPdfFile ? (
              <div className="flex h-48 flex-col items-center justify-center bg-gray-50 p-4 text-center">
                <FileText className="mb-2 h-10 w-10 text-gray-400" />
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Open PDF
                </a>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center bg-gray-50 p-4">
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Open Document
                </a>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}