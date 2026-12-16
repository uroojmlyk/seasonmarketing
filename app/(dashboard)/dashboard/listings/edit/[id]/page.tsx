// FILE PATH: app/(dashboard)/dashboard/listings/edit/[id]/page.tsx   (REPLACE)
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import PropertyForm from "@/features/properties/components/PropertyForm";
import { Alert } from "@/features/auth/components/AuthUI";
import { DashPage, ErrorBlock, LoadingBlock, PageHeader } from "@/features/dashboard/components/DashUI";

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
    (async () => {
      try {
        const res = await fetch(`/api/properties/${id}`, { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) throw new Error(data?.error ?? "Listing not found.");
        if (!cancelled) setInitialData(data.data.property);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load this listing.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <DashPage>
      <div>
        <Link href={returnTo} className="inline-flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-ink">
          <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
          Back
        </Link>
        <div className="mt-3">
          <PageHeader title="Edit listing" description="Saved changes are sent to our team for review again before they go live." />
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock label="Loading listing" />
      ) : !initialData ? (
        <div className="rounded-xl border border-neutral-200 bg-white">
          <ErrorBlock message={error || "Listing not found."} />
        </div>
      ) : (
        <>
          {initialData.status === "rejected" && initialData.rejectionReason && (
            <Alert>
              <span className="font-semibold">Our team could not approve this listing.</span> {initialData.rejectionReason} Please fix it and save to send it again.
            </Alert>
          )}
          <PropertyForm
            initialData={initialData}
            onSuccess={() => {
              router.push(returnTo);
              router.refresh();
            }}
          />
        </>
      )}
    </DashPage>
  );
}

export default function EditListingPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading listing" />}>
      <EditListingContent />
    </Suspense>
  );
}