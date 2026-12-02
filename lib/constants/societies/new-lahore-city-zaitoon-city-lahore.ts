// FILE PATH: lib/constants/societies/new-lahore-city-zaitoon-city-lahore.ts   (NEW)
// import { defineSociety, STANDARD_DOCUMENTS } from "./define";
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

import type { PlanTable } from "./types";

/** New Lahore City ke 5 enclaves par same starting-price table lagti hai (ek jagah likhi, baar baar use) */
const NLC_PRICES: PlanTable = {
  title: "New Lahore City starting prices (2020)",
  columns: ["Size", "Starting price"],
  rows: [
    ["3 Marla", "16.5 lakh"],
    ["5 Marla", "27.5 lakh"],
    ["7 Marla", "38.5 lakh"],
    ["10 Marla", "55 lakh"],
    ["1 Kanal", "1 crore"],
    ["2 Kanal", "2 crore"],
  ],
  note: "Official plan then: 20% down + 10 quarterly. 2026 market: 5 Marla 10 to 50 lakh, 10 Marla 28 to 65 lakh, 1 Kanal 40 lakh to 1.35 crore.",
};

const NLC_GROUP = "New Lahore City enclaves";
const NLC_START = "16.5 lakh (3 M, 2020)";

export default defineSociety("new-lahore-city-zaitoon-city-lahore", {
  summary:
    "Two neighbouring Zaitoon Group projects on Main Canal Bank Road near Bahria Town and the Ring Road Multan Road interchange. New Lahore City is largely developed with possession in several enclaves; Zaitoon City offers 3 to 20 Marla on a 4-year plan.",
  plansPeriod: "Published plans 2016-2025",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "LDA/DMP-III/1961" },
    { label: "Developer", value: "Zaitoon Group" },
    { label: "Owners", value: "Mian Ayaz & Mian Ijaz Anwar" },
    { label: "Founded", value: "1987" },
    { label: "Location", value: "Main Canal Bank Road" },
    { label: "Main boulevard", value: "150 ft" },
    { label: "Green area", value: "About 55% for lifestyle" },
    { label: "Plan", value: "Up to 4 years" },
    { label: "Ring Road", value: "6 min" },
  ],
  caution:
    "Most published plans are several years old. Reader comments on older articles reported disputes over balloting delays and development charges. Confirm the NOC, plot status and dues with Zaitoon Group and LDA.",
  planIntro: {
    title: "Long, low installments",
    text: "New Lahore City: 20% down + 10 quarterly. Zaitoon City: booking, then 42 monthly and 8 bi-annual installments over 4 years, possession after 60% paid.",
  },
  blocks: [
    {
      id: "royal-enclave",
      name: "Royal Enclave",
      kicker: "5, 10 Marla, 1 Kanal",
      group: NLC_GROUP,
      sizes: "5 M - 1 K",
      payment: "20% down + 10 quarterly",
      startsFrom: NLC_START,
      intro: "Possession handed over in some blocks.",
      tables: [NLC_PRICES],
    },
    {
      id: "premium-enclave",
      name: "Premium Enclave",
      kicker: "5, 10 Marla, 1 Kanal",
      group: NLC_GROUP,
      sizes: "5 M - 1 K",
      payment: "20% down + 10 quarterly",
      startsFrom: NLC_START,
      intro: "Possession handed over in some blocks.",
      tables: [NLC_PRICES],
    },
    {
      id: "pearl-enclave",
      name: "Pearl Enclave",
      kicker: "Developed · Zaitoon Villas",
      group: NLC_GROUP,
      sizes: "5 M - 1 K",
      payment: "20% down + 10 quarterly",
      startsFrom: NLC_START,
      intro: "Well developed and populated; home to Zaitoon Villas.",
      tables: [NLC_PRICES],
    },
    {
      id: "platinum-enclave",
      name: "Platinum Enclave (Phase II)",
      kicker: "5 & 8 Marla · 4 years",
      group: NLC_GROUP,
      sizes: "5, 8 M",
      payment: "20% down + 48 monthly + 4 annual",
      startsFrom: NLC_START,
      intro: "Canal-facing enclave in Phase II: 20% down, 48 monthly and 4 annual installments; 10% lump-sum discount.",
      tables: [NLC_PRICES],
    },
    {
      id: "overseas-enclave",
      name: "Overseas Enclave",
      kicker: "5 Marla to 2 Kanal",
      group: NLC_GROUP,
      sizes: "5 M - 2 K",
      payment: "20% down + 10 quarterly",
      startsFrom: NLC_START,
      intro: "Well developed; possession handed over. Offers 5, 7, 10 Marla, 1 and 2 Kanal.",
      tables: [NLC_PRICES],
    },
    {
      id: "zaitoon-city-phase-1-2",
      name: "Zaitoon City - Phase 1 & 2",
      kicker: "3 to 20 Marla · 4 years",
      group: "Zaitoon City",
      sizes: "3 - 20 M",
      payment: "Booking + 42 monthly + 8 biannual",
      startsFrom: "2,250,000 (3 M)",
      intro:
        "Zaitoon City on Main Canal Road, 1 minute from New Lahore City. LDA approved (LDA/DMP-III/1961). Overseas Block: 3, 5, 10 Marla.",
      tables: [
        {
          title: "Zaitoon City plan (published)",
          columns: ["Size", "Total (PKR)", "Booking", "42 monthly", "8 bi-annual"],
          rows: [
            ["3 Marla", "2,250,000", "225,000", "17,500", "137,000"],
            ["5 Marla", "3,750,000", "375,000", "27,500", "275,000"],
          ],
          note: "Check: the parts add up to 2,056,000 (3 M) and 3,730,000 (5 M), short of the totals. A confirmation payment is likely missing. 4-year plan; possession after 60% paid; 10% lump-sum discount.",
        },
        {
          title: "Zaitoon City 3 Marla (other published plan)",
          columns: ["Payment", "Amount (PKR)"],
          rows: [
            ["Total", "2,100,000"],
            ["Booking", "210,000"],
            ["Confirmation (2 months)", "210,000"],
            ["Monthly", "17,000"],
            ["7 biannual", "152,572 each"],
          ],
          note: "Count of monthly installments not stated.",
        },
      ],
    },
    {
      id: "zaitoon-villas-terrace-homes",
      name: "Zaitoon Villas & Terrace Homes",
      kicker: "3 & 5 Marla built homes",
      group: "Zaitoon City",
      sizes: "3, 5 M",
      payment: "20% + 3 years",
      startsFrom: "4,400,000",
      intro:
        "Ready villas in Block A, Phase 2: 20% booking, 3-year plan, possession in 3 years. Terrace Homes: 2-bed on 5 Marla.",
      tables: [
        {
          title: "Villa floors (published)",
          columns: ["Floor", "Area", "Price (PKR)"],
          rows: [
            ["Ground", "872 sq ft", "5,200,000"],
            ["First", "853 sq ft", "4,800,000"],
            ["Second", "853 sq ft", "4,400,000"],
          ],
          note: "Installments from PKR 31,806.",
        },
      ],
    },
    {
      id: "commercial",
      name: "Commercial",
      kicker: "2 to 8 Marla",
      group: "Zaitoon City",
      sizes: "2 - 8 M",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "New Lahore City: 2, 5, 8 Marla. Zaitoon City: 4, 6, 8 Marla.",
      askNote: "Commercial prices vary by location. Ask for the latest list.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Lahore Development Authority (LDA)" },
      { label: "Letter number", value: "LDA/DMP-III/1961" },
      { label: "Utilities", value: "NOC for Sui Gas and grid station (May 2024)" },
    ],
    statement:
      "Zaitoon City and New Lahore City are reported as LDA approved under LDA/DMP-III/1961. In 2024 Zaitoon Group got NOCs for a Sui Gas connection and an electric grid station in New Lahore City.",
    warning: "Confirm which phase the NOC covers on LDA's list.",
  },
  location: {
    intro:
      "On Main Canal Bank Road next to NFC Phase 2, near Bahria Town Lahore, with access from Multan Road, Sundar Raiwind Road and the Ring Road SL-III interchange.",
    driveTimes: [
      { time: "1 min", label: "Multan Road / Sundar Raiwind Road" },
      { time: "6 min", label: "Ring Road (Multan Road Interchange)" },
      { time: "13 min", label: "Bahria Town Lahore" },
      { time: "15 min", label: "Ferozepur Road" },
      { time: "30 min", label: "Lahore Airport" },
    ],
    nearby: ["Bahria Town", "NFC Society", "Victoria City", "Sui Gas Society Phase 2", "UOL", "UMT"],
    mapQuery: "Zaitoon City Main Canal Bank Road Lahore",
  },
  masterPlan: {
    title: "Master Plans",
    description:
      "New Lahore City: Royal, Premium, Pearl, Platinum and Overseas Enclaves plus Phase III. Zaitoon City: Phases 1 and 2 with an Overseas Block and villas in Block A.",
    glance: [
      { label: "NLC enclaves", value: "5 + Phase III" },
      { label: "Zaitoon City", value: "Phase 1 & 2" },
      { label: "Main boulevard", value: "150 ft" },
      { label: "Lifestyle area", value: "About 55%" },
    ],
    blockMaps: ["New Lahore City", "Phase III", "Zaitoon City Phase 1", "Zaitoon City Phase 2"],
  },
  developer: {
    title: "Owner & Developer: Zaitoon Group",
    summary:
      "Both projects belong to Zaitoon Group, founded in 1987 and owned by Mian Ayaz Anwar and Mian Ijaz Anwar. Head office: 29-B Main Gulberg, Lahore.",
    facts: [
      { label: "Owners", value: "Mian Ayaz Anwar & Mian Ijaz Anwar" },
      { label: "Developer", value: "Zaitoon Group" },
      { label: "Founded", value: "1987" },
      { label: "Contact", value: "0800-11011 · 042-111-639-547" },
    ],
    projects: [
      { label: "New Lahore City", value: "Canal Bank Road" },
      { label: "Zaitoon City", value: "Canal Bank Road" },
      { label: "Zaitoon Lifestyle", value: "Jia Bagga Road" },
      { label: "Centre Point Plaza", value: "Gulberg" },
      { label: "Japan Center", value: "Cooper Road" },
      { label: "Landmark Plaza", value: "Jail Road" },
      { label: "Lucky Center", value: "Jail Road" },
    ],
  },
  progress: {
    timeline: [
      { when: "2016", update: "First ballot; Phase III launched" },
      { when: "2019", update: "Pre-allocation for all customers" },
      { when: "2020", update: "Overseas & Pearl developed, possession given" },
      { when: "2024", update: "Sui Gas and grid station NOCs" },
    ],
  },
  facilities: [
    { title: "Club", text: "Zaitoon Club House and hotel." },
    { title: "Mosque", text: "Zaitoon Grand Masjid." },
    { title: "Education", text: "Operational school." },
    { title: "Entertainment", text: "Gold Cinema, adventure park." },
    { title: "Commercial", text: "Shopping mall, food court, banks." },
    { title: "Utilities", text: "Underground wiring, gas, water, sewerage." },
    { title: "Security", text: "Gated, 24/7 security." },
    { title: "Parks", text: "Parks in every block." },
  ],
  costs: {
    rows: [
      { label: "Lump-sum discount", value: "10%" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the enclave and plot number.",
      "Confirm dues and development charges.",
      "Check LDA status.",
      "Transfer at Zaitoon office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose", text: "Enclave or Zaitoon City block." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Book", text: "Booking amount." },
      { title: "Installments", text: "Monthly and bi-annual." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "New Lahore City & Zaitoon City: Frequently Asked Questions",
  faq: [
    { q: "Are they approved?", a: "Reported LDA approved, LDA/DMP-III/1961. Confirm on LDA's list." },
    { q: "Who owns them?", a: "Zaitoon Group, owned by Mian Ayaz Anwar and Mian Ijaz Anwar." },
    { q: "Is there possession?", a: "Yes, in Overseas, Pearl and parts of Royal and Premium Enclaves." },
    { q: "What is the plan?", a: "Up to 4 years; possession after 60% paid in Zaitoon City." },
    { q: "Are houses available?", a: "Yes, Zaitoon Villas and Terrace Homes." },
  ],
  disclaimer:
    "Information only, based on published details for Zaitoon Group projects (Zameen area guides and news, checked November 2026). Plans and prices are older and change often. Confirm with Zaitoon Group and LDA before you pay.",
  seo: {
    title: "New Lahore City & Zaitoon City Payment Plan 2026",
    description:
      "Zaitoon City 3 Marla from PKR 22.5 lakh. New Lahore City enclaves, LDA NOC LDA/DMP-III/1961, payment plans and map. Book with Season Marketing.",
  },
});