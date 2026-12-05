// FILE PATH: lib/constants/societies/types.ts   (UPDATED)

export type CitySlug = "lahore" | "islamabad";

/** Hero chip ka rang: approved = green, partial/unconfirmed = amber, government = blue */
export type NocState = "approved" | "partial" | "unconfirmed" | "government";

export interface Fact {
  label: string;
  value: string;
}

export interface PlanTable {
  title: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface Block {
  /** anchor id: #block-<id> */
  id: string;
  name: string;
  /** card ke upar chhoti line, e.g. "564 Kanal · developed" */
  kicker: string;
  /** "All blocks at a glance" table me group heading */
  group: string;
  sizes: string;
  payment: string;
  startsFrom: string;
  intro?: string;
  tables?: PlanTable[];
  notes?: string[];
  /** jab public price na ho */
  askNote?: string;
}

export interface DriveTime {
  time: string;
  label: string;
}

export interface TimelineRow {
  when: string;
  update: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

/** Light meta: navbar, listing page aur cards ke liye (chhota, client bundle me safe) */
export interface SocietyMeta {
  slug: string;
  name: string;
  city: CitySlug;
  cityLabel: string;
  nocState: NocState;
  nocLabel: string;
  startsFrom: { label: string; value: string };
  sizes: string;
  authority: string;
  cardSummary: string;
}

/** Poora society page data */
export interface Society extends SocietyMeta {
  /** hero paragraph */
  summary: string;
  plansPeriod: string; // "Published plans 2024-2026"
  updated: string; // "November 2026"
  heroFacts: Fact[];
  caution: string; // "Before you invest" note
  planIntro: { title: string; text: string; tables?: PlanTable[] };
  blocks: Block[];

  legal: { rows: Fact[]; statement: string; warning?: string };
  location: {
    intro: string;
    driveTimes: DriveTime[];
    nearby: string[];
    /**
     * Google Maps embed query.
     * ⚠️ Ab optional hai (mapQuery?: string). Agar diya ho to map embed hoga,
     * warna map section skip ho jayega.
     */
    mapQuery?: string;
  };
  masterPlan: {
    title: string;
    description: string;
    glance: Fact[];
    /** extra tables (land use, road widths wagera) */
    tables?: PlanTable[];
    notes?: string[];
    blockMaps: string[];
    /** official image jab mil jaye: "/images/societies/<file>.webp" */
    image?: string;
  };
  developer: {
    title: string;
    summary: string;
    facts: Fact[];
    projects: Fact[];
    /** guideline: serious legal issue ho to dated neutral note */
    statusNote?: string;
    /** extra paragraphs (mission, message wagera) */
    notes?: string[];
  };
  progress: { timeline: TimelineRow[] };
  facilities: Step[];
  costs: { title?: string; rows: Fact[]; verifySteps: string[] };
  booking: { title?: string; intro?: string; steps: Step[]; documents: string[] };
  faqTitle: string;
  faq: FaqItem[];
  disclaimer: string;
  seo: { title: string; description: string };
}