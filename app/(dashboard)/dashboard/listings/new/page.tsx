// FILE PATH: app/(dashboard)/dashboard/listings/new/page.tsx
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import PropertyForm from "@/features/properties/components/PropertyForm";

/** Sirf dashboard ke andar ka safe path allow karta hai (open redirect se bachao). */
function safeReturnTo(value: string | null): string {
  if (value && value.startsWith("/dashboard") && !value.startsWith("//")) return value;
  return "/dashboard";
}

function NewListingContent() {
  const router = useRouter();
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href={returnTo}
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2 py-1 text-[11px] font-bold text-neutral-600 transition hover:bg-neutral-200"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="h-2.5 w-2.5" />
            Back
          </Link>
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Create Listing
            </div>
            <h1 className="text-3xl font-black tracking-tight text-ink">Add New Property</h1>
            <p className="text-sm text-neutral-600">
              Fill in the details below. Your listing will go live once approved by the admin.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-bold text-amber-900">Approval Required</p>
            <p className="mt-1 text-xs text-amber-800">
              All new listings must be reviewed by our moderation team. This usually takes up to 24 hours.
            </p>
          </div>
        </div>

        <PropertyForm
          onSuccess={() => {
            router.push(returnTo);
            router.refresh();
          }}
        />
      </main>
    </div>
  );
}

export default function NewListingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
      <NewListingContent />
    </Suspense>
  );
}