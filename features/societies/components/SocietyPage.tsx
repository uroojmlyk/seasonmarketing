// FILE PATH: features/societies/components/SocietyPage.tsx   (REPLACE)
//
// Section order: default = guideline section 6; overseas = section 8 (legal + developer pehle).
// Naya design: hero ke neeche sticky section nav (standard / overseas switch ke sath).

import Link from "next/link";
import type { Society } from "@/lib/constants/societies/types";
import { SocietyHero } from "./SocietyHero";
import { BlockGuideSection, PaymentPlansSection } from "./PaymentSections";
import {
  CostsSection,
  DeveloperSection,
  FacilitiesSection,
  LegalSection,
  LocationSection,
  MasterPlanSection,
  ProgressSection,
} from "./InfoSections";
import { BookingSection, ContactSection, FaqSection, WhySection } from "./ActionSections";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { SocietyJsonLd } from "./SocietyJsonLd";

export type SocietyView = "default" | "overseas";

type Key =
  | "blocks" | "payment" | "legal" | "location" | "masterplan" | "developer"
  | "progress" | "facilities" | "costs" | "booking" | "faq" | "why" | "contact";

const LABELS: Record<Key, string> = {
  blocks: "Choose your block",
  payment: "Plot sizes & prices",
  legal: "NOC & approval",
  location: "Location",
  masterplan: "Master plan",
  developer: "Owner & developer",
  progress: "Development & news",
  facilities: "Facilities",
  costs: "Charges & transfer",
  booking: "How to book",
  faq: "FAQ",
  why: "Why Season",
  contact: "Contact",
};

const ORDER: Record<SocietyView, Key[]> = {
  default: ["blocks", "payment", "legal", "location", "masterplan", "developer", "progress", "facilities", "costs", "booking", "faq", "why", "contact"],
  overseas: ["legal", "developer", "blocks", "payment", "location", "masterplan", "progress", "costs", "booking", "facilities", "faq", "why", "contact"],
};

export function SocietyPage({ society, view = "default" }: { society: Society; view?: SocietyView }) {
  const overseas = view === "overseas";
  const keys = ORDER[view].filter((k) => (k === "blocks" ? society.blocks.length > 1 : true));
  const jump = keys.map((k) => ({ id: k, label: LABELS[k] }));

  const render = (key: Key, index: number) => {
    switch (key) {
      case "blocks": return <BlockGuideSection key={key} society={society} index={index} />;
      case "payment": return <PaymentPlansSection key={key} society={society} index={index} />;
      case "legal": return <LegalSection key={key} society={society} index={index} />;
      case "location": return <LocationSection key={key} society={society} index={index} />;
      case "masterplan": return <MasterPlanSection key={key} society={society} index={index} />;
      case "developer": return <DeveloperSection key={key} society={society} index={index} />;
      case "progress": return <ProgressSection key={key} society={society} index={index} />;
      case "facilities": return <FacilitiesSection key={key} society={society} index={index} />;
      case "costs": return <CostsSection key={key} society={society} index={index} />;
      case "booking": return <BookingSection key={key} society={society} index={index} overseas={overseas} />;
      case "faq": return <FaqSection key={key} society={society} index={index} />;
      case "why": return <WhySection key={key} index={index} />;
      case "contact": return <ContactSection key={key} society={society} index={index} />;
    }
  };

  return (
    <div className="overflow-x-clip bg-white">
      <SocietyJsonLd society={society} />
      <SocietyHero
        society={society}
        jump={jump}
        toggle={{
          href: overseas ? `/societies/${society.slug}` : `/societies/${society.slug}/overseas`,
          label: overseas ? "Standard view" : "Overseas buyer view",
        }}
      />
      {keys.map((k, i) => render(k, i + 1))}

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 bg-night px-4 py-5 text-[12.5px] text-white/55 sm:px-6">
        <Link href={overseas ? `/societies/${society.slug}` : `/societies/${society.slug}/overseas`} className="font-semibold text-brand-400 hover:text-brand-300">
          {overseas ? "Switch to standard view" : "Overseas buyer view"}
        </Link>
        <span>Prices updated {society.updated}</span>
      </div>
      <FloatingWhatsApp societyName={society.name} />
    </div>
  );
}