// FILE PATH: app/(public)/buy/page.tsx   (REPLACE)
// Buy page. Design: features/search/components/IntentPage.tsx (Rent page bhi wahi). Yahan sirf lafz, tasveerein aur budget.
import type { Metadata } from "next";
import IntentPage from "@/features/search/components/IntentPage";

export const metadata: Metadata = {
  title: "Buy Property in Pakistan | Season Marketing",
  description: "Find the best properties for sale across Pakistan. Browse houses, plots, and commercial spaces.",
};

const CRORE = 10_000_000;

export default function BuyPage() {
  return (
    <IntentPage
      intent="buy"
      title="Find a home to buy"
      text="Houses, flats, plots, shops and offices across Pakistan."
      image="/images/societies/nova-city-islamabad.webp"
      types={[
        { label: "Houses", href: "/properties?intent=buy&category=homes&type=house", image: "/images/house-3.jpg" },
        { label: "Flats", href: "/properties?intent=buy&category=homes&type=flat", image: "/images/islamabadhero.jpg" },
        { label: "Plots", href: "/properties?intent=buy&category=plots", image: "/images/plot-2.jpg" },
        { label: "Shops and offices", href: "/properties?intent=buy&category=commercial", image: "/images/office-2.jpg" },
      ]}
      budgetTitle="How much can you spend?"
      budgets={[
        { label: "Up to 50 lakh", max: CRORE / 2 },
        { label: "50 lakh to 1 crore", min: CRORE / 2, max: CRORE },
        { label: "1 to 3 crore", min: CRORE, max: 3 * CRORE },
        { label: "3 to 5 crore", min: 3 * CRORE, max: 5 * CRORE },
        { label: "More than 5 crore", min: 5 * CRORE },
      ]}
      listTitle="Newest for sale"
      safeTitle="First time buying?"
      safeText="Read our short safety list before you pay anyone."
    />
  );
}