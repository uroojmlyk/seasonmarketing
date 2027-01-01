// FILE PATH: app/(public)/rent/page.tsx   (REPLACE)
// Rent page. Design: features/search/components/IntentPage.tsx (Buy page bhi wahi). Yahan sirf lafz, tasveerein aur budget.
import type { Metadata } from "next";
import IntentPage from "@/features/search/components/IntentPage";

export const metadata: Metadata = {
  title: "Rent Property in Pakistan | Season Marketing",
  description: "Find the best properties for rent across Pakistan. Browse houses, apartments, and portions with verified owners.",
};

export default function RentPage() {
  return (
    <IntentPage
      intent="rent"
      title="Find a home to rent"
      text="Houses, flats and offices across Pakistan, paid monthly."
      image="/images/hero/hero-interior.jpg"
      types={[
        { label: "Houses", href: "/properties?intent=rent&category=homes&type=house", image: "/images/house-8.jpg" },
        { label: "Flats", href: "/properties?intent=rent&category=homes&type=flat", image: "/images/flat-3.jpg" },
        { label: "Portions", href: "/properties?intent=rent&category=homes&type=upper-portion", image: "/images/upper-portion-1.jpg" },
        { label: "Shops and offices", href: "/properties?intent=rent&category=commercial", image: "/images/office-1.jpg" },
      ]}
      budgetTitle="What can you pay each month?"
      budgets={[
        { label: "Up to 50,000", max: 50_000 },
        { label: "50,000 to 1 lakh", min: 50_000, max: 100_000 },
        { label: "1 to 2 lakh", min: 100_000, max: 200_000 },
        { label: "More than 2 lakh", min: 200_000 },
      ]}
      listTitle="Newest for rent"
      safeTitle="First time renting?"
      safeText="Read our short safety list before you sign or pay."
    />
  );
}