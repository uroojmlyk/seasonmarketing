// FILE PATH: features/societies/components/SocietyPage.tsx   (NEW)
//
// Society page assembler. Section order guideline ke mutabiq:
//   default  : section 6 ki sequence
//   overseas : section 8 ki sequence (legal + developer pehle, price baad me)

import type { Society } from "@/lib/constants/societies/types";
import { SocietyHero } from "./SocietyHero";
import { JumpNav, type JumpItem } from "./JumpNav";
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

type SectionKey =
  | "blocks"
  | "payment"
  | "legal"
  | "location"
  | "masterplan"
  | "developer"
  | "progress"
  | "facilities"
  | "costs"
  | "booking"
  | "faq"
  | "why"
  | "contact";

const LABELS: Record<SectionKey, string> = {
  blocks: "Choose block",
  payment: "Payment plans",
  legal: "NOC & approval",
  location: "Location",
  masterplan: "Master plan",
  developer: "Developer",
  progress: "Progress",
  facilities: "Facilities",
  costs: "Charges",
  booking: "How to book",
  faq: "FAQ",
  why: "Why Season",
  contact: "Contact",
};

const ORDER: Record<SocietyView, SectionKey[]> = {
  default: [
    "blocks", "payment", "legal", "location", "masterplan", "developer",
    "progress", "facilities", "costs", "booking", "faq", "why", "contact",
  ],
  overseas: [
    "legal", "developer", "blocks", "payment", "location", "masterplan",
    "progress", "costs", "booking", "facilities", "faq", "why", "contact",
  ],
};

export function SocietyPage({ society, view = "default" }: { society: Society; view?: SocietyView }) {
  // "Choose your block" sirf multi-block societies me
  const keys = ORDER[view].filter((k) => (k === "blocks" ? society.blocks.length > 1 : true));
  const items: JumpItem[] = keys.map((k) => ({ id: k, label: LABELS[k] }));
  const overseas = view === "overseas";

  const render = (key: SectionKey, index: number) => {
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
    <div className="bg-white">
      <SocietyJsonLd society={society} />
      <SocietyHero society={society} />
      <JumpNav
        items={items}
        toggle={
          overseas
            ? { href: `/societies/${society.slug}`, label: "Standard view" }
            : { href: `/societies/${society.slug}/overseas`, label: "Overseas buyer view" }
        }
      />
      {keys.map((k, i) => render(k, i + 1))}
      <footer className="bg-black px-4 py-8 text-xs text-neutral-400 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p>
            <span className="font-bold text-neutral-300">Disclaimer: </span>
            {society.disclaimer}
          </p>
          <p className="mt-2">Prices updated: {society.updated}.</p>
        </div>
      </footer>
      <FloatingWhatsApp societyName={society.name} />
    </div>
  );
}