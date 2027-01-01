// FILE PATH: features/societies/components/SocietyPage.tsx   (REPLACE)
//
// Tarteeb: hero (tasveer), foran payment plan, khulasa, phir baqi hisse ek ek line me (tap par khulte hain).
// Section order: default = guideline section 6; overseas = section 8 (legal + developer pehle).

import Link from "next/link";
import type { Society } from "@/lib/constants/societies/types";
import { SocietyGlance, SocietyHero } from "./SocietyHero";
import { PaymentPlansSection } from "./PaymentSections";
import { JumpNav } from "./JumpNav";
import { BlockHashOpener } from "./BlockHashOpener";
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
  | "payment" | "legal" | "location" | "masterplan" | "developer"
  | "progress" | "facilities" | "costs" | "booking" | "faq" | "why" | "contact";

const LABELS: Record<Key, string> = {
  payment: "Prices & plans",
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
  default: ["legal", "location", "masterplan", "developer", "progress", "facilities", "costs", "booking", "faq", "why", "contact"],
  overseas: ["legal", "developer", "location", "masterplan", "progress", "costs", "booking", "facilities", "faq", "why", "contact"],
};

export function SocietyPage({ society, view = "default" }: { society: Society; view?: SocietyView }) {
  const overseas = view === "overseas";
  const keys = ORDER[view];
  const jump = (["payment", ...keys] as Key[]).map((k) => ({ id: k, label: LABELS[k] }));

  const render = (key: Key, index: number) => {
    switch (key) {
      case "payment": return null;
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
    <div className="overflow-x-clip bg-[#f1f0ee]">
      <SocietyJsonLd society={society} />
      <BlockHashOpener />
      <SocietyHero society={society} />
      <PaymentPlansSection society={society} />
      <div className="mt-8">
        <JumpNav
          items={jump}
          toggle={{
            href: overseas ? `/societies/${society.slug}` : `/societies/${society.slug}/overseas`,
            label: overseas ? "Standard view" : "Overseas buyer view",
          }}
        />
      </div>
      <SocietyGlance society={society} />
      <div className="mx-auto max-w-7xl px-4 space-y-3 pb-12 pt-8 text-ink sm:px-6 lg:px-8 lg:pb-20 lg:pt-10">
        {keys.filter((k) => k !== "contact").map((k, i) => render(k, i + 1))}
      </div>
      {render("contact", keys.length)}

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