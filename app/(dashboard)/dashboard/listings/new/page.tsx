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
  return "/dashboard/listings";
}

function NewListingContent() {
  const router = useRouter();
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));

  return (
    <DashPage>
      <div>
        <Link href={returnTo} className="inline-flex items-center gap-2 text-[15px] font-semibold text-neutral-700 hover:text-ink">
          <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
          Back
        </Link>
        <div className="mt-3">
          <PageHeader
            title="Post a property"
            description="6 easy steps. Keep 3 photos, 1 video and your papers ready."
          />
        </div>
      </div>

      <PropertyForm
        onSuccess={() => {
          // Admin wapas admin list par, baaki sab apni listings par (wahan "listing sent" ka message aata hai)
          router.push(returnTo.startsWith("/dashboard/admin") ? returnTo : "/dashboard/listings?submitted=1");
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