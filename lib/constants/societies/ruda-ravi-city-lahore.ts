// FILE PATH: lib/constants/societies/ruda-ravi-city-lahore.ts   (NEW)
// import { defineSociety } from "./define";

import { defineSociety } from "./define";

const CONFIRM = "Confirm with RUDA";

export default defineSociety("ruda-ravi-city-lahore", {
  summary:
    "The Ravi Riverfront Urban Development Project, a government megaproject along 46 km of the Ravi River, about 102,000 acres in three phases. Chahar Bagh is its flagship residential scheme next to Ring Road and the M-2.",
  plansPeriod: "RUDA plans 2022-2026",
  updated: "November 2026",
  heroFacts: [
    { label: "Authority", value: "RUDA (Govt of Punjab)" },
    { label: "Length", value: "46 km riverfront" },
    { label: "Area", value: "About 102,000 acres" },
    { label: "Phases", value: "3" },
    { label: "Groundbreaking", value: "Dec 2020" },
    { label: "Flagship", value: "Chahar Bagh" },
    { label: "Airport", value: "10-25 min" },
    { label: "Ring Road", value: "7 min" },
  ],
  caution:
    "RUDA is a government authority, so buy only through RUDA or its authorised sales partners. Land acquisition was challenged in court in 2021. Plans differ by launch (Chahar Bagh, Enclave, Reva), so confirm the current one with RUDA.",
  planIntro: {
    title: "Each RUDA launch has its own plan",
    text: "Chahar Bagh: 10% down with 2- or 3-year plans. Enclave: 10% down, 16 quarterly over 4 years. Reva: 15% down, 12 quarterly.",
  },
  blocks: [
    {
      id: "chahar-bagh-main",
      name: "Chahar Bagh (Main)",
      kicker: "10 Marla & 1 Kanal · balloted 2022",
      group: "Residential projects",
      sizes: "10 M, 1 K",
      payment: "10% down + 8 or 12 quarterly",
      startsFrom: "12,000,000 (10 M)",
      intro:
        "RUDA's flagship residential scheme next to the Ring Road interchange on the M-2, launched in 2022 by ballot.",
      tables: [
        {
          title: "Chahar Bagh plot prices",
          columns: ["Size", "Regular", "Corner", "Park facing"],
          rows: [
            ["10 Marla", "12,000,000", "13,200,000", "13,200,000"],
            ["1 Kanal", "20,000,000", "22,000,000", "22,000,000"],
          ],
        },
        {
          title: "Chahar Bagh plans",
          columns: ["Plan", "Payment", "Installments", "Discount"],
          rows: [
            ["Plan 1", "100% upfront", "-", "10%"],
            ["Plan 2 (2 years)", "10% down", "8 quarterly", "5%"],
            ["Plan 3 (3 years)", "10% down", "12 quarterly", "-"],
          ],
          note: "Overseas Pakistanis: extra 5% discount.",
        },
        {
          title: "2-year schedule (regular plot, after 5% discount)",
          columns: ["Size", "Total", "Down 10%", "Quarterly x 8"],
          rows: [
            ["10 Marla", "11,400,000", "1,140,000", "1,282,500"],
            ["1 Kanal", "19,000,000", "1,900,000", "2,137,500"],
          ],
          note: "Totals check: down payment plus 8 installments equals the total.",
        },
      ],
    },
    {
      id: "chahar-bagh-enclave",
      name: "Chahar Bagh Enclave",
      kicker: "3 Marla to 1 Kanal · 4 years",
      group: "Residential projects",
      sizes: "3 M - 1 K",
      payment: "10% down + 16 quarterly",
      startsFrom: "3,600,000 (3 M)",
      intro:
        "Opened November 2023: no ballot, 10% down, 4-year plan, possession promised within 2 to 3 years. Civil works over 168 acres at 43% progress (2025).",
      tables: [
        {
          title: "Enclave plan (as advertised)",
          columns: ["Size", "Total (PKR)", "Down 10%", "Quarterly x 16"],
          rows: [
            ["3 Marla", "3,600,000", "360,000", "202,500"],
            ["5 Marla", "6,000,000", "600,000", "337,500"],
            ["7 Marla", "8,400,000", "840,000", "472,500"],
            ["10 Marla", "12,000,000", "1,200,000", "675,000"],
            ["1 Kanal", "24,000,000", "2,400,000", "1,350,000"],
          ],
          note: "Totals check (10% down plus 16 quarterly installments of 5.625%). Figures come from a sales listing, so confirm with RUDA.",
        },
      ],
    },
    {
      id: "chahar-bagh-reva",
      name: "Chahar Bagh Reva",
      kicker: "5 Marla to 1 Kanal · lakeside",
      group: "Residential projects",
      sizes: "5 M - 1 K",
      payment: "15% down + 12 quarterly",
      startsFrom: "8,000,000 (5 M)",
      intro:
        "A lakeside premium community within Chahar Bagh along the Ravi riverfront, with Ring Road access.",
      tables: [
        {
          title: "Reva plan (RUDA)",
          columns: ["Size", "Total (PKR)", "Down 15%", "Quarterly x 12"],
          rows: [
            ["5 Marla", "8,000,000", "1,200,000", "566,667"],
            ["10 Marla", CONFIRM, "15%", "12 quarterly"],
            ["1 Kanal", CONFIRM, "15%", "12 quarterly"],
          ],
          note: "Excludes development charges and taxes. Processing fee from PKR 5,000. Market range PKR 80 lakh to 3 crore.",
        },
      ],
    },
    {
      id: "chahar-bagh-farms",
      name: "Chahar Bagh Farms",
      kicker: "Farmhouses",
      group: "Residential projects",
      sizes: "Farmhouse",
      payment: "Ask",
      startsFrom: "Ask",
      intro:
        "Government-backed farmhouse community 1 km from Kala Khatai Road, near the Shahdara Interchange on the Lahore-Sialkot Motorway.",
      askNote: "Farmhouse sizes and plan: ask RUDA for the latest schedule.",
    },
    {
      id: "signature-commercial",
      name: "Signature Commercial",
      kicker: "Main 200 ft boulevard",
      group: "Commercial & apartments",
      sizes: "Commercial",
      payment: "Ask",
      startsFrom: "Ask",
      intro:
        "Commercial plots on Chahar Bagh's 200 ft main boulevard with direct Ring Road access.",
      askNote: "Commercial sizes and prices: ask RUDA for the latest schedule.",
    },
    {
      id: "chahar-bagh-west-end",
      name: "Chahar Bagh West End",
      kicker: "2-bed apartments",
      group: "Commercial & apartments",
      sizes: "2-bed",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "Apartments within Chahar Bagh developed by RUDA.",
      askNote: "Apartment prices and plan: ask RUDA.",
    },
  ],
  legal: {
    rows: [
      { label: "Authority", value: "Ravi Urban Development Authority (RUDA)" },
      { label: "Law", value: "RUDA Act 2020" },
      { label: "Owner", value: "Government of Punjab" },
      { label: "Contact", value: "042-111-11-7832 · customerservices@ruda.gov.pk" },
    ],
    statement:
      "RUDA is the government authority with full control of the Ravi riverfront project area under the RUDA Act 2020. Its own schemes, such as Chahar Bagh, do not need a separate private-society NOC.",
    warning:
      "Land acquisition was challenged in the Lahore High Court in 2021. Buy only from RUDA or its authorised sales partners.",
  },
  location: {
    intro:
      "Along the Ravi River in Lahore. Chahar Bagh is next to the Ring Road interchange on the M-2 at Harbanspura side.",
    driveTimes: [
      { time: "7 min", label: "L-20 Ring Road" },
      { time: "8 min", label: "Shadbagh / Shahalmi / Androon Lahore" },
      { time: "10 min", label: "Allama Iqbal Airport (per RUDA ads)" },
      { time: "12 min", label: "N-60" },
      { time: "15 min", label: "N-5 GT Road" },
    ],
    nearby: ["M-2 Motorway", "Ring Road", "Shahdara", "Lahore Press Club Housing", "Green City", "Kala Khatai Road"],
    mapQuery: "Chahar Bagh RUDA Ravi City Lahore",
  },
  masterPlan: {
    title: "Ravi City Master Plan",
    description:
      "A 46 km lake with three barrages, urban forest and six water treatment plants (Phase 1); Innovation City (Phase 2); Sports, Knowledge and Eco Cities (Phase 3). Reported as 208 sectors and 12 cities.",
    glance: [
      { label: "Area", value: "About 102,000 acres" },
      { label: "River length", value: "46 km" },
      { label: "Phases", value: "3" },
      { label: "Sectors", value: "208 (reported)" },
      { label: "Planner", value: "Meinhardt Group" },
    ],
    blockMaps: ["Ravi City overall plan", "Chahar Bagh", "Chahar Bagh Enclave", "Reva"],
  },
  developer: {
    title: "Owner & Developer: RUDA",
    summary:
      "The project is owned by the Government of Punjab and developed by the Ravi Urban Development Authority (RUDA), created under the RUDA Act 2020. Master planning by Meinhardt Group. RUDA CEO: Imran Amin (2025).",
    facts: [
      { label: "Owner", value: "Government of Punjab" },
      { label: "Developer", value: "RUDA" },
      { label: "CEO", value: "Imran Amin (2025)" },
      { label: "Office", value: "151 Abu Bakar Block, Garden Town, Lahore" },
    ],
    projects: [
      { label: "Chahar Bagh", value: "Flagship residential" },
      { label: "Chahar Bagh Enclave", value: "No-ballot plots" },
      { label: "Reva", value: "Lakeside residential" },
      { label: "Chahar Bagh Farms", value: "Farmhouses" },
      { label: "Signature Commercial", value: "200 ft boulevard" },
      { label: "West End", value: "Apartments" },
      { label: "RUDA Industrial Zone", value: "Completed infrastructure" },
    ],
  },
  progress: {
    timeline: [
      { when: "Dec 2020", update: "Groundbreaking" },
      { when: "2022", update: "Chahar Bagh launched and balloted" },
      { when: "Nov 2023", update: "Enclave booking opened" },
      { when: "2025", update: "Embankments in progress; Enclave civil works 43%; Industrial Zone complete" },
    ],
  },
  facilities: [
    { title: "Eco design", text: "Green belts, wetlands, urban forest, botanical gardens." },
    { title: "Security", text: "24-hour security and CCTV." },
    { title: "Mosque", text: "Grand mosque." },
    { title: "Utilities", text: "Energy, gas, water." },
    { title: "Water", text: "Lake and barrages on the Ravi." },
    { title: "Commercial", text: "Signature Commercial on 200 ft boulevard." },
  ],
  costs: {
    rows: [
      { label: "Processing / form fee", value: "PKR 5,000 to 12,000 by launch" },
      { label: "Corner / park-facing", value: "+10%" },
      { label: "Lump-sum discount", value: "Up to 10%" },
      { label: "Development charges", value: "Reva: extra" },
      { label: "Taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Buy from RUDA or an authorised partner only.",
      "Check the plot on RUDA records.",
      "Confirm dues with RUDA.",
      "Transfer through RUDA.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a project", text: "Chahar Bagh, Enclave or Reva." },
      { title: "Apply", text: "Form online or at bank / RUDA partner." },
      { title: "Pay down payment", text: "10 to 15% depending on project." },
      { title: "Installments", text: "Quarterly to RUDA." },
    ],
    documents: ["Two passport-size photographs", "Two CNIC copies", "Two CNIC copies of nominee", "Processing fee proof"],
  },
  faqTitle: "RUDA Ravi City Lahore: Frequently Asked Questions",
  faq: [
    { q: "Is RUDA government-run?", a: "Yes, RUDA belongs to the Government of Punjab." },
    { q: "What is Chahar Bagh?", a: "RUDA's flagship housing scheme near Ring Road and the M-2." },
    { q: "Is there a ballot?", a: "Chahar Bagh main was balloted; Enclave plots were offered without ballot." },
    { q: "What sizes are available?", a: "3 Marla to 1 Kanal, plus farmhouses, commercial and apartments." },
    { q: "How long is the plan?", a: "2 to 4 years depending on project." },
  ],
  disclaimer:
    "Information only, based on published RUDA details and Zameen reports (checked November 2026). RUDA projects are government-run but plans change by launch. Confirm with RUDA (042-111-11-7832) before you pay.",
  seo: {
    title: "RUDA Ravi City Lahore Payment Plan 2026 | Chahar Bagh",
    description:
      "Enclave 3 Marla from PKR 36 lakh. RUDA Ravi City payment plans, NOC status, location map and Chahar Bagh prices. Book with Season Marketing.",
  },
});