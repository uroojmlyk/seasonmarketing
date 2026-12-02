// FILE PATH: lib/constants/societies/union-town-lahore.ts   (NEW)
// import { defineSociety, STANDARD_DOCUMENTS } from "./define";
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

import type { Block, PlanTable } from "./types";

/** Blocks B-F par same approximate plan table lagti hai */
const APPROX_PLAN: PlanTable = {
  title: "Approximate plans by size (Nov 2025)",
  columns: ["Plot size", "Total (approx.)", "Down payment", "Term"],
  rows: [
    ["3 Marla", "7,500,000", "2,500,000", "2 years"],
    ["5 Marla", "11,500,000", "3,500,000", "2 years"],
    ["10 Marla", "18 to 20 million", "5 to 6 million", "2 years"],
    ["20 Marla (1 Kanal)", "35 million", "10 million", "2 years"],
  ],
  note: "Dealer figures; development charges included. Confirm the exact schedule.",
};

function block(id: string, name: string, kicker: string, intro: string): Block {
  return {
    id,
    name,
    kicker,
    group: "Residential blocks",
    sizes: "3, 5, 10, 20 M",
    payment: "2-year plan",
    startsFrom: "7,500,000 (3 M)",
    intro,
    tables: [APPROX_PLAN],
  };
}

export default defineSociety("union-town-lahore", {
  summary:
    "A gated community by Union Developers at the junction of Abdul Sattar Edhi Road and Pine Avenue, Lahore. Launched June 2022 and fully balloted in November 2022; residential plots on a 2-year plan.",
  plansPeriod: "Published plans 2025-2026",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "LDA approved" },
    { label: "Developer", value: "Union Developers (Pvt) Ltd" },
    { label: "Backed by", value: "Mian Amir Mehmood (per source)" },
    { label: "Plan", value: "2 years" },
    { label: "Launched", value: "June 2022" },
    { label: "Balloted", value: "November 2022" },
    { label: "Blocks", value: "A - F" },
    { label: "Frontage", value: "1,500 ft" },
    { label: "Main road", value: "150 ft LDA road" },
  ],
  caution:
    "Union Developers publishes plans as images; figures here come from Zameen and dealer listings. The LDA NOC number is not published, so confirm it with LDA.",
  planIntro: {
    title: "2 years residential, 2.5 years commercial",
    text: "Residential plots: advance, a payment within 45 days, 6 quarterly and 2 yearly installments. Development charges are included.",
  },
  blocks: [
    {
      id: "block-a",
      name: "Block A",
      kicker: "Near Johar Town",
      group: "Residential blocks",
      sizes: "3, 5, 10, 20 M",
      payment: "2-year plan",
      startsFrom: "11,495,000 (5 M)",
      intro: "Underpass connectivity to Qadir Top Chowk.",
      tables: [
        {
          title: "5 Marla 2-year plan (published)",
          columns: ["Payment", "Amount (PKR)"],
          rows: [
            ["Advance", "1,495,000"],
            ["Within 45 days", "2,000,000"],
            ["6 quarterly (650,000 each)", "3,900,000"],
            ["2 yearly (2,050,000 each)", "4,100,000"],
            ["Total", "11,495,000"],
          ],
          note: "Totals check.",
        },
      ],
    },
    block("block-b", "Block B", "Plotting complete", "Plotting and street layout completed."),
    block("block-c", "Block C", "New map", "New map released with direct access to Raiwind Road."),
    block(
      "block-d",
      "Block D",
      "Canal side · head office",
      "Canal-side development; 10 Marla plot cutting underway; Union Developers head office here."
    ),
    block(
      "block-e",
      "Block E",
      "Infrastructure work",
      "Land levelling and infrastructure; community mosque foundation laid."
    ),
    block("block-f", "Block F", "Residential", "Listed among Union Town blocks."),
    {
      id: "commercial-union-downtown",
      name: "Commercial - Union DownTown",
      kicker: "2 to 10 Marla · 2.5 years",
      group: "Commercial",
      sizes: "2 - 10 M",
      payment: "2.5-year plan",
      startsFrom: "2 crore",
      intro: "Commercial plots of 2 (2.66), 4, 6, 8 (main boulevard) and 10 Marla on a 2.5-year plan.",
      tables: [
        {
          title: "Commercial (listed range)",
          columns: ["Size", "Price range (PKR)"],
          rows: [["2 to 10 Marla", "2 crore to 17.95 crore"]],
          note: "Commercial schedules are published as images only. Ask for the current plan.",
        },
      ],
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Lahore Development Authority (LDA)" },
      { label: "Also reported", value: "WASA and WAPDA approvals" },
      { label: "Developer", value: "Union Developers (Pvt) Ltd" },
    ],
    statement: "Union Town is described as an LDA-approved scheme. The NOC number is not published.",
    warning: "Confirm on LDA's approved list.",
  },
  location: {
    intro:
      "At the junction of Abdul Sattar Edhi Road and Pine Avenue, with direct access from the Halloki Interchange on Ring Road; next to Etihad Town Gate 2.",
    driveTimes: [
      { time: "2 min", label: "WAPDA Town Phase 2" },
      { time: "2-3 min", label: "Motorway interchange" },
      { time: "5 min", label: "Johar Town / Thokar Niaz Baig" },
      { time: "10 min", label: "Shaukat Khanum Hospital" },
      { time: "30 min", label: "Allama Iqbal Airport" },
    ],
    nearby: ["Etihad Town", "Chhatri Chowk", "Valencia", "LDA Avenue 1", "Punjab University Housing", "UCP"],
    mapQuery: "Union Town Pine Avenue Lahore",
  },
  masterPlan: {
    title: "Union Town Master Plan",
    description:
      "Blocks A to F, a commercial district \"Union DownTown\", Business Bay, IT Park, medical complex, school, Grand Jamia Mosque and community club.",
    glance: [
      { label: "Blocks", value: "A - F" },
      { label: "Residential", value: "3, 5, 10, 20 Marla" },
      { label: "Commercial", value: "2 - 10 Marla" },
      { label: "Main road", value: "150 ft" },
    ],
    blockMaps: ["Overall master plan", "Block A", "Block B", "Block C", "Block D", "Block E"],
  },
  developer: {
    title: "Owner & Developer: Union Developers",
    summary:
      "Union Town is a project of Union Developers (Pvt) Ltd (Etihad Group), the developer of Etihad Town. Dealer sources say it is backed by Mian Amir Mehmood.",
    facts: [
      { label: "Developer", value: "Union Developers (Pvt) Ltd" },
      { label: "Backed by", value: "Mian Amir Mehmood (per source)" },
    ],
    projects: [
      { label: "Etihad Town Phases 1-4", value: "Lahore" },
      { label: "Liberty Lands", value: "Lahore (Liberty Lands files can merge into Union Town)" },
      { label: "Union Living / Union Luxury Apartments", value: "Lahore" },
      { label: "Central Park Townhouses", value: "Lahore" },
      { label: "Etihad Garden", value: "Rahim Yar Khan" },
    ],
  },
  progress: {
    timeline: [
      { when: "June 2022", update: "Launched" },
      { when: "Nov 2022", update: "100% balloted" },
      { when: "May 2025", update: "On-site work started" },
      { when: "Late 2025", update: "150 ft main road under construction; Blocks A-E in progress" },
      { when: "Nov 2026", update: "LDA road linking Raiwind Road and Ali Razaabad under construction" },
    ],
  },
  facilities: [
    { title: "IT Park", text: "Billed as Pakistan's first international-standard IT park." },
    { title: "Commercial", text: "Union DownTown, Business Bay, Commercial Broadway." },
    { title: "Health", text: "Medical complex." },
    { title: "Education", text: "International-standard school." },
    { title: "Mosque", text: "Grand Jamia Mosque." },
    { title: "Club", text: "Community club and parks." },
    { title: "Security", text: "Gated, 24/7 CCTV." },
    { title: "Utilities", text: "Underground utilities, fire protection." },
  ],
  costs: {
    rows: [
      { label: "Development charges", value: "Included in plan" },
      { label: "Transfer fee", value: "Confirm with developer" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the block and plot number.",
      "Confirm dues with Union Developers.",
      "Check LDA approval.",
      "Transfer at the developer office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a plot", text: "Block and size." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Pay advance", text: "Then the 45-day payment." },
      { title: "Installments", text: "Quarterly and yearly." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Union Town Lahore: Frequently Asked Questions",
  faq: [
    { q: "Is Union Town approved?", a: "It is described as LDA approved. The NOC number is not published, so confirm with LDA." },
    { q: "Where is it?", a: "Abdul Sattar Edhi Road and Pine Avenue, next to Etihad Town." },
    { q: "What sizes are there?", a: "3, 5, 10 and 20 Marla residential; 2 to 10 Marla commercial." },
    { q: "What is the plan?", a: "2 years for residential, 2.5 years for commercial." },
    { q: "Who is the developer?", a: "Union Developers (Etihad Group)." },
  ],
  disclaimer:
    "Information only, based on published details for Union Town (Union Developers, Zameen and dealer-published plans; checked November 2026). Confirm prices and plans with Union Developers and LDA before you pay.",
  seo: {
    title: "Union Town Lahore Payment Plan 2026 | LDA, Map",
    description:
      "3 Marla from PKR 75 lakh on a 2-year plan. Union Town Lahore payment plans, LDA status, Pine Avenue location map and master plan.",
  },
});