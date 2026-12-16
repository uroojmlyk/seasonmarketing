// FILE PATH: app/(dashboard)/dashboard/listings/new/page.tsx   (REPLACE)
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import PropertyForm from "@/features/properties/components/PropertyForm";
import { DashPage, LoadingBlock, PageHeader } from "@/features/dashboard/components/DashUI";

/** Sirf dashboard ke andar ka safe path (open redirect se bachao) */
function safeReturnTo(value: string | null): string {
  if (value && value.startsWith("/dashboard") && !value.startsWith("//")) return value;
  return "/dashboard";
}

function NewListingContent() {
  const router = useRouter();
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));

  return (
    <DashPage>
      <div>
        <Link href={returnTo} className="inline-flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-ink">
          <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
          Back
        </Link>
        <div className="mt-3">
          <PageHeader
            title="Post a property"
            description="Fill in the details, add photos and upload the ownership documents. Our team reviews every listing before it goes live."
          />
        </div>
      </div>

      <PropertyForm
        onSuccess={() => {
          router.push(`${returnTo}${returnTo.includes("?") ? "&" : "?"}submitted=1`);
          router.refresh();
        }}
      />
    </DashPage>
  );
}

export default function NewListingPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading form" />}>
      <NewListingContent />
    </Suspense>
  );
}