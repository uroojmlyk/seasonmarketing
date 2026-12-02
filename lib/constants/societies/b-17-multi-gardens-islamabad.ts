// FILE PATH: lib/constants/societies/b-17-multi-gardens-islamabad.ts   (NEW)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("b-17-multi-gardens-islamabad", {
  summary:
    "CDA sector B-17 by Multi Professionals Cooperative Housing Society (MPCHS), at the foot of the Margalla Hills between GT Road and the M-1 Motorway. Plus Multi Gardens Phase 2 on Chakri Road, on a 5-year plan.",
  plansPeriod: "Listings updated Nov 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "Authority", value: "CDA (sector B-17)" },
    { label: "Developer", value: "MPCHS" },
    { label: "Phase 1", value: "Developed / resale" },
    { label: "Phase 2", value: "Chakri Road · 5-year plan" },
    { label: "Location", value: "Between GT Road and M-1" },
    { label: "Phase 2 · 5 Marla", value: "PKR 3,080,000" },
    { label: "Sizes", value: "5 M - 1 K" },
  ],
  caution:
    "b17.com.pk is a dealer's site (Advice Associates), not MPCHS's own. Phase 1 prices are dealer listings. The Phase 2 NOC is still pending, and its page copies text from a Lahore project. CDA issued MPCHS a show-cause notice on 20 Nov 2025 over converting park and public-building sites in Blocks A & B. Check the plot with MPCHS and CDA before paying.",
  planIntro: {
    title: "Two ways to buy",
    text: "Phase 1 (B-17): developed plots bought on resale, full payment, transferred through MPCHS. Phase 2 (Chakri Road): new plots on a 5-year plan — down payment, then 20 quarterly installments, or a lump sum with 20% off.",
  },
  blocks: [
    {
      id: "phase-1",
      name: "B-17 Multi Gardens Phase 1",
      kicker: "Developed / resale plots",
      group: "Residential",
      sizes: "5, 7, 8, 10 Marla, 1 Kanal",
      payment: "Resale · full payment",
      startsFrom: "Market price",
      intro:
        "Developed plots in CDA sector B-17, between GT Road and the M-1 Motorway at the foot of the Margalla Hills. Bought on resale and transferred through MPCHS.",
      notes: [
        "Prices are dealer listings as of Nov 2026.",
        "Transfer is through MPCHS; confirm dues and development charges.",
      ],
    },
    {
      id: "phase-2",
      name: "Multi Gardens Phase 2",
      kicker: "Chakri Road · 5-year plan",
      group: "Residential",
      sizes: "5 Marla - 1 Kanal",
      payment: "Down + 20 quarterly",
      startsFrom: "3,080,000 (5 M)",
      intro:
        "New phase on Chakri Road on a 5-year plan: down payment, then 20 quarterly installments, or a lump sum with 20% off.",
      tables: [
        {
          title: "Phase 2 - 5-year plan (example)",
          columns: ["Plot size", "Total (PKR)", "Payment"],
          rows: [
            ["5 Marla", "3,080,000", "Down + 20 quarterly, or lump sum -20%"],
          ],
          note: "NOC is still pending. Confirm the current price list and the NOC with MPCHS and CDA before paying.",
        },
      ],
    },
    {
      id: "apartments-shops-villas",
      name: "Apartment, Shops & Villas",
      kicker: "On installments",
      group: "Other",
      sizes: "Not published",
      payment: "Installments",
      startsFrom: "Ask",
      intro: "Apartments, shops and villas offered on installments.",
      askNote: "Details are on the dealer site; ask MPCHS for the current schedule.",
    },
  ],
  legal: {
    rows: [
      { label: "Authority (Phase 1)", value: "CDA sector B-17" },
      { label: "Developer", value: "Multi Professionals Cooperative Housing Society (MPCHS)" },
      { label: "Phase 2 NOC", value: "Pending (per source)" },
      { label: "CDA notice", value: "Show-cause notice on 20 Nov 2025 over park/public-building site conversion" },
    ],
    statement:
      "Phase 1 (B-17) is a CDA sector. Phase 2's NOC is still pending. CDA issued MPCHS a show-cause notice on 20 Nov 2025 over converting park and public-building sites in Blocks A & B.",
    warning:
      "Check the plot with MPCHS and CDA before paying. Confirm which phase, block and plot you are buying.",
  },
  location: {
    intro:
      "CDA sector B-17 sits at the foot of the Margalla Hills, between GT Road and the M-1 Motorway. Multi Gardens Phase 2 is on Chakri Road.",
    driveTimes: [
      { time: "On", label: "GT Road" },
      { time: "On", label: "M-1 Motorway" },
      { time: "Ask", label: "Chakri Road (Phase 2)" },
    ],
    nearby: ["GT Road", "M-1 Motorway", "Margalla Hills", "Chakri Road"],
    mapQuery: "B-17 Multi Gardens Islamabad",
  },
  masterPlan: {
    title: "B-17 Multi Gardens Master Plan",
    description:
      "Phase 1 is CDA sector B-17 with developed blocks A and B (and further blocks per MPCHS). Phase 2 is on Chakri Road with 5 Marla to 1 Kanal plots.",
    glance: [
      { label: "Phase 1", value: "CDA sector B-17" },
      { label: "Phase 2", value: "Chakri Road" },
      { label: "Sizes", value: "5 Marla - 1 Kanal" },
      { label: "Plan (Phase 2)", value: "5 years" },
    ],
    blockMaps: ["Phase 1 overall", "Phase 2 overall"],
  },
  developer: {
    title: "Owner & Developer: MPCHS",
    summary:
      "Multi Professionals Cooperative Housing Society (MPCHS) is the developer of B-17 Multi Gardens. CDA issued MPCHS a show-cause notice on 20 Nov 2025 over converting park and public-building sites in Blocks A & B.",
    facts: [
      { label: "Developer", value: "Multi Professionals Cooperative Housing Society (MPCHS)" },
      { label: "Phase 1 authority", value: "CDA (sector B-17)" },
      { label: "Phase 2 NOC", value: "Pending (per source)" },
    ],
    projects: [
      { label: "B-17 Multi Gardens Phase 1", value: "CDA sector B-17" },
      { label: "Multi Gardens Phase 2", value: "Chakri Road" },
    ],
    statusNote:
      "CDA show-cause notice dated 20 Nov 2025 over converting park and public-building sites in Blocks A & B. Phase 2 NOC is still pending. Check the latest position with MPCHS and CDA.",
  },
  progress: {
    timeline: [
      { when: "Phase 1", update: "Developed; resale plots traded through MPCHS" },
      { when: "Phase 2", update: "Selling on a 5-year plan; NOC pending" },
      { when: "20 Nov 2025", update: "CDA show-cause notice over park/public-building site conversion in Blocks A & B" },
      { when: "Nov 2026", update: "Listings updated 11-20 Nov 2026; checked 22 Nov 2026" },
    ],
  },
  facilities: [
    { title: "Location", text: "At the foot of the Margalla Hills, between GT Road and the M-1 Motorway." },
    { title: "Access", text: "Direct GT Road and M-1 Motorway access." },
    { title: "Utilities", text: "Confirm with MPCHS per block." },
    { title: "Security", text: "Confirm with MPCHS." },
  ],
  costs: {
    rows: [
      { label: "Development charges", value: "Confirm with MPCHS" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Lump-sum discount (Phase 2)", value: "20%" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the phase, block and plot number.",
      "Confirm dues with MPCHS.",
      "Check the CDA status (Phase 1) and the Phase 2 NOC.",
      "Transfer at the MPCHS office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose phase", text: "Phase 1 (resale) or Phase 2 (new, 5-year plan)." },
      { title: "Visit", text: "Site visit with Season Marketing." },
      { title: "Verify", text: "NOC, dues and plot status." },
      { title: "Pay", text: "Full payment (Phase 1) or down payment + installments (Phase 2)." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "B-17 Multi Gardens Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is B-17 approved?", a: "Phase 1 is CDA sector B-17. Phase 2's NOC is still pending — confirm with MPCHS and CDA." },
    { q: "Who is the developer?", a: "Multi Professionals Cooperative Housing Society (MPCHS)." },
    { q: "What is the Phase 2 plan?", a: "5-year plan: down payment then 20 quarterly installments, or a lump sum with 20% off." },
    { q: "What happened in November 2025?", a: "CDA issued MPCHS a show-cause notice over converting park and public-building sites in Blocks A & B. Check the latest position." },
    { q: "Where is it?", a: "At the foot of the Margalla Hills, between GT Road and the M-1 Motorway. Phase 2 is on Chakri Road." },
  ],
  disclaimer:
    "Information only, based on listings updated 11-20 Nov 2026 (checked 22 Nov 2026) and news reports. Prices, the Phase 2 NOC and the CDA notice can change — confirm everything with MPCHS and CDA before you pay.",
  seo: {
    title: "B-17 Multi Gardens Islamabad Payment Plan 2026 | Phase 2",
    description:
      "Phase 2 5 Marla from PKR 30.8 lakh. B-17 Multi Gardens Islamabad Phase 1 resale, Phase 2 5-year plan, CDA status and master plan. Book with Season Marketing.",
  },
});