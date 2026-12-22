// FILE PATH: app/(public)/agencies/page.tsx   (REPLACE)
import { Suspense } from "react";
import type { Metadata } from "next";
import AgencyDirectory from "@/features/agents/components/AgencyDirectory";

export const metadata: Metadata = {
  title: "Property Agencies | Season Marketing",
  description: "Find property agencies for houses, plots and commercial space across Pakistan.",
};

export default function AgenciesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AgencyDirectory />
    </Suspense>
  );
}