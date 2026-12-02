// FILE PATH: features/societies/components/SocietyJsonLd.tsx   (NEW)
//
// Structured data: FAQPage + BreadcrumbList + RealEstateAgent (Season).

import type { Society } from "@/lib/constants/societies/types";
import { SEASON } from "@/lib/constants/season";

export function SocietyJsonLd({ society }: { society: Society }) {
  const url = `${SEASON.website}/societies/${society.slug}`;

  const data = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: society.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEASON.website },
        { "@type": "ListItem", position: 2, name: "Societies", item: `${SEASON.website}/societies` },
        { "@type": "ListItem", position: 3, name: society.cityLabel, item: `${SEASON.website}/societies?city=${society.city}` },
        { "@type": "ListItem", position: 4, name: society.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      name: SEASON.legalName,
      url: SEASON.website,
      email: SEASON.email,
      telephone: SEASON.phone,
      address: SEASON.office,
    },
  ];

  return (
    <script
      type="application/ld+json"
      // JSON-LD ke andar "<" escape (XSS se bachao)
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}