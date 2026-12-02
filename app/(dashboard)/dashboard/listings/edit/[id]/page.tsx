// FILE PATH: app/(dashboard)/dashboard/listings/edit/[id]/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSpinner } from "@fortawesome/free-solid-svg-icons";
import PropertyForm from "@/features/properties/components/PropertyForm";

function safeReturnTo(value: string | null): string {
  if (value && value.startsWith("/dashboard") && !value.startsWith("//")) return value;
  return "/dashboard";
}

function EditListingContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [initialData, setInitialData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function fetchProperty() {
      try {
        const res = await fetch(`/api/properties/${id}`, { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) {
          throw new Error(data?.error ?? "Property not found or unauthorized.");
        }
        if (!cancelled) setInitialData(data.data.property);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load property.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    fetchProperty();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-50">
        <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm font-bold text-red-600">{error || "Property not found or unauthorized."}</p>
        <Link href={returnTo} className="mt-4 inline-block text-sm font-bold text-brand-600 hover:underline">
          Go back
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href={returnTo}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back
          </Link>
          <h1 className="mt-4 text-3xl font-black text-ink">Edit Property</h1>
          <p className="text-sm text-neutral-500">
            Update the details below and save changes. Edited listings are sent for review again.
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <PropertyForm
          initialData={initialData}
          onSuccess={() => {
            router.push(returnTo);
            router.refresh();
          }}
        />
      </main>
    </div>
  );
}

export default function EditListingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
      <EditListingContent />
    </Suspense>
  );
}