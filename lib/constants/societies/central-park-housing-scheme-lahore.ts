// FILE PATH: lib/constants/societies/central-park-housing-scheme-lahore.ts   (NEW)
// import { defineSociety, STANDARD_DOCUMENTS } from "./define";
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

import type { Block } from "./types";

/** Developed blocks (A, AA, B...H) ek jaisi hain, isliye helper se banti hain */
function developedBlock(id: string, name: string, kicker = "Residential"): Block {
  return {
    id,
    name,
    kicker,
    group: "Residential blocks",
    sizes: "5 M - 2 K",
    payment: "Resale",
    startsFrom: "Market price",
    intro: "Residential block of Central Park.",
    notes: ["Developed block: plots trade on the open market (for example 5 Marla at 50 to 55 lakh in 2025-26)."],
  };
}

export default defineSociety("central-park-housing-scheme-lahore", {
  summary:
    "A large gated scheme on Ferozepur Road, Lahore, by Urban Developers, about 9,500 Kanal in Blocks A to J, with developed blocks, families living and new plots in Block J on a 2-year plan.",
  plansPeriod: "Published prices",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "LDA approved (confirm)" },
    { label: "Developer", value: "Urban Developers" },
    { label: "Owner", value: "Mian Tahir Javed (per source)" },
    { label: "Area", value: "About 9,500 Kanal" },
    { label: "Location", value: "Ferozepur Road" },
    { label: "Blocks", value: "A - J (13)" },
    { label: "Ring Road", value: "5 min" },
    { label: "DHA", value: "7 min" },
  ],
  caution:
    "One source calls the LDA approval \"alleged\", and the owner attribution is unclear. Payment schedules are published as images only. Verify the NOC on LDA's list and the plan with Urban Developers.",
  planIntro: {
    title: "New plots in Block J",
    text: "Block J: 2-year plan. Block A1: 3-year plan (12 quarterly). Older blocks trade on the market.",
  },
  blocks: [
    {
      id: "block-j",
      name: "Block J",
      kicker: "3.5 to 10 Marla · 2-year plan",
      group: "Residential blocks",
      sizes: "3.5, 5, 10 M",
      payment: "2-year plan",
      startsFrom: "3,490,000 (3.5 M)",
      intro: "Newest residential block on a 2-year plan.",
      tables: [
        {
          title: "Block J prices (Zameen)",
          columns: ["Size", "Total (PKR)", "Plan"],
          rows: [
            ["3.5 Marla", "3,490,000", "2 years"],
            ["5 Marla", "4,990,000", "2 years"],
            ["10 Marla", "8,990,000", "2 years"],
          ],
          note: "Installment breakdown is published as image only. Ask for the schedule.",
        },
      ],
    },
    {
      id: "block-a1",
      name: "Block A1 & A1 Executive",
      kicker: "5 & 10 Marla · 3 years",
      group: "Residential blocks",
      sizes: "5, 10 M",
      payment: "3-year plan",
      startsFrom: "Ask",
      intro: "5 and 10 Marla plots with underground electricity on a 3-year plan.",
      askNote: "3-year plan, 12 quarterly installments. Ask for current prices.",
    },
    {
      id: "block-bb",
      name: "Block BB",
      kicker: "5 Marla",
      group: "Residential blocks",
      sizes: "5 M",
      payment: "Installments",
      startsFrom: "Market price",
      intro: "5 Marla plots with underground electricity on easy installments; 100 ft main boulevard.",
      notes: ["Developed block: plots trade on the open market (for example 5 Marla at 50 to 55 lakh in 2025-26)."],
    },
    developedBlock("block-a", "Block A"),
    developedBlock("block-aa", "Block AA"),
    developedBlock("block-b", "Block B"),
    developedBlock("block-c", "Block C"),
    developedBlock("block-d", "Block D"),
    developedBlock("block-e", "Block E"),
    developedBlock("block-f", "Block F"),
    developedBlock("block-g", "Block G"),
    developedBlock("block-h", "Block H"),
    {
      id: "townhouses",
      name: "Central Park Townhouses",
      kicker: "Ground + 2 · 40 months",
      group: "Houses & commercial",
      sizes: "Townhouse",
      payment: "40 months",
      startsFrom: "About 2.2 crore (5 M house)",
      intro:
        "Townhouses by Union Developers inside Central Park on a 40-month plan. 5 Marla customised houses also offered on 3-year plans (about PKR 2.2 crore).",
      askNote: "Ask for current townhouse prices.",
    },
    {
      id: "commercial",
      name: "Commercial",
      kicker: "3, 4 & 8 Marla",
      group: "Houses & commercial",
      sizes: "3, 4, 8 M",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "Commercial market plots of 3, 4 and 8 Marla.",
      askNote: "Ask for current commercial prices.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Lahore Development Authority (LDA)" },
      { label: "Status", value: "Listed as LDA approved; one source says \"allegedly\"" },
      { label: "Developer", value: "Urban Developers" },
    ],
    statement: "Listings describe Central Park as LDA approved, but no NOC number is published.",
    warning: "Check LDA's approved list before buying.",
  },
  location: {
    intro: "On Ferozepur Road, Lahore, near Bahria Nasheman and Palm City.",
    driveTimes: [
      { time: "2 min", label: "Palm City / Bahria Nasheman" },
      { time: "5 min", label: "Ring Road" },
      { time: "7 min", label: "DHA Lahore" },
      { time: "10 min", label: "LDA City / Bahria Town / Airport (per source)" },
      { time: "25 min", label: "Model Town / Kalma Chowk / Gulberg" },
    ],
    nearby: ["Ferozepur Road", "Palm City", "Bahria Nasheman", "Safari Garden", "Tulip Garden", "LDA City"],
    mapQuery: "Central Park Housing Scheme Ferozepur Road Lahore",
  },
  masterPlan: {
    title: "Central Park Master Plan",
    description:
      "Blocks A, A1, AA, B, BB, C, D, E, F, G, H and J, with a 500-Kanal main park, medical university, hospital, schools and commercial market.",
    glance: [
      { label: "Area", value: "About 9,500 Kanal" },
      { label: "Blocks", value: "A - J" },
      { label: "Main park", value: "500 Kanal" },
      { label: "Main boulevard", value: "100 ft" },
    ],
    blockMaps: ["Overall master plan", "Block A / A1", "Block BB", "Block J"],
  },
  developer: {
    title: "Owner & Developer: Urban Developers",
    summary:
      "Central Park is developed by Urban Developers. One source names Mian Tahir Javed as owner. Townhouses inside the scheme are built by Union Developers.",
    facts: [
      { label: "Developer", value: "Urban Developers" },
      { label: "Owner", value: "Mian Tahir Javed (per source, unconfirmed)" },
      { label: "Townhouses", value: "Union Developers" },
    ],
    projects: [
      { label: "Central Park Housing Scheme", value: "Ferozepur Road" },
      { label: "Central Park Townhouses", value: "By Union Developers" },
    ],
  },
  progress: {
    timeline: [
      { when: "2015", update: "Block A 100% developed; B 50%, G 70%, F 30%" },
      { when: "Possession", update: "Block A and developed parts of F & G" },
      { when: "2025-26", update: "Block J and A1 selling on installments" },
    ],
  },
  facilities: [
    { title: "Parks", text: "500-Kanal main park, block parks." },
    { title: "Health", text: "Hospital and medical university." },
    { title: "Education", text: "Schools (LGS)." },
    { title: "Commercial", text: "Commercial market, shopping mall." },
    { title: "Utilities", text: "Water filtration plant, sewerage, Sui gas, electricity." },
    { title: "Security", text: "Gated, 24/7 CCTV." },
    { title: "Mosque", text: "Mosques." },
    { title: "Sports", text: "Cricket and football grounds." },
  ],
  costs: {
    rows: [
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the block and plot number.",
      "Confirm dues with Urban Developers.",
      "Check LDA approval.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose", text: "Block J, A1 or resale." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "NOC, dues and possession." },
      { title: "Pay", text: "Booking then installments." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Central Park Housing Scheme Lahore: Frequently Asked Questions",
  faq: [
    { q: "Is Central Park approved?", a: "Listings say LDA approved; confirm on LDA's list." },
    { q: "Who develops it?", a: "Urban Developers." },
    { q: "Where is it?", a: "Ferozepur Road, near Palm City and Bahria Nasheman." },
    { q: "What can I book now?", a: "Block J (3.5 to 10 Marla) on a 2-year plan; A1 on a 3-year plan." },
    { q: "Is there possession?", a: "Yes, in developed blocks such as A." },
  ],
  disclaimer:
    "Information only, based on published details for Central Park Housing Scheme (Zameen and dealer sources, checked November 2026). Confirm prices, plans and approvals with Urban Developers and LDA before you pay.",
  seo: {
    title: "Central Park Lahore Payment Plan 2026 | Block J, NOC",
    description:
      "Block J 3.5 Marla from PKR 34.9 lakh. Central Park Housing Scheme Ferozepur Road: plans, LDA status, map and master plan. Book with Season Marketing.",
  },
});