// FILE PATH: lib/constants/societies/faisal-town-phase-1-islamabad.ts   (NEW)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("faisal-town-phase-1-islamabad", {
  summary:
    "A 4,735-Kanal RDA-approved housing society by Faisal Town Group in Sector F-18, on Rawalpindi-Kohat Road beside the M-1 Motorway. A mature society with possession delivered in Blocks A, B and C, and a new Block B-1 on installments.",
  plansPeriod: "Prices as published Nov 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "RDA approved" },
    { label: "Area", value: "4,735.90 Kanal" },
    { label: "Developer", value: "Faisal Town Group" },
    { label: "Location", value: "Sector F-18, Rawalpindi-Kohat Road" },
    { label: "Motorway", value: "M-1 beside" },
    { label: "Possession", value: "Blocks A, B, C delivered" },
    { label: "Block B-1", value: "New · installments" },
    { label: "5 Marla", value: "PKR 80.2 lakh (Block B-1)" },
  ],
  caution:
    "Prices are as published, checked November 2026. Blocks A, B, C are resale full-payment plots; Block B-1 is new on installments. Confirm current prices and possession status before paying.",
  planIntro: {
    title: "Two ways to buy",
    text: "Blocks A, B, C: developed plots with possession, bought at the price ranges shown. Block B-1: new plots on 30% down and 10 quarterly installments, or 15% off for lump sum.",
  },
  blocks: [
    {
      id: "block-a",
      name: "Block A",
      kicker: "Most premium · possession given",
      group: "Developed blocks",
      sizes: "8 Marla - 1 Kanal, commercial",
      payment: "Resale · full payment",
      startsFrom: "10,000,000 (8 M)",
      intro:
        "The most premium block, next to the main gate on Rawalpindi-Kohat Road. Fully developed, with possession delivered; plots for sale at attractive prices.",
      tables: [
        {
          title: "Residential plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["8 Marla", "30 x 60"],
            ["10 Marla", "35 x 70"],
            ["1 Kanal", "50 x 90"],
          ],
        },
        {
          title: "Commercial plot sizes",
          columns: ["Plot (ft)", "Area (sq ft)"],
          rows: [
            ["50 x 60", "3,000"],
            ["50 x 65", "3,250"],
            ["70 x 60", "4,200"],
            ["90 x 80", "7,200"],
          ],
        },
        {
          title: "Price range",
          columns: ["Plot size", "Price range (PKR)"],
          rows: [
            ["8 Marla", "10,000,000 - 16,000,000"],
            ["10 Marla", "14,000,000 - 19,000,000"],
            ["1 Kanal", "30,000,000 - 35,000,000"],
          ],
          note: "Price ranges as published; resale plots, full payment. Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "block-b",
      name: "Block B",
      kicker: "Developed · possession",
      group: "Developed blocks",
      sizes: "8 Marla - 1 Kanal, commercial",
      payment: "Resale · full payment",
      startsFrom: "Ask for current list",
      intro: "Developed block with possession delivered; plots for sale on resale.",
      askNote: "Ask for the current price list.",
    },
    {
      id: "block-c",
      name: "Block C",
      kicker: "Developed · possession",
      group: "Developed blocks",
      sizes: "8 Marla - 1 Kanal, commercial",
      payment: "Resale · full payment",
      startsFrom: "Ask for current list",
      intro: "Developed block with possession delivered; plots for sale on resale.",
      askNote: "Ask for the current price list.",
    },
    {
      id: "block-b-1",
      name: "Block B-1",
      kicker: "New · installments",
      group: "New block",
      sizes: "5 Marla",
      payment: "30% down + 10 quarterly",
      startsFrom: "8,020,000 (5 M)",
      intro:
        "New block on installments: 30% down payment and 10 quarterly installments, or 15% off for lump sum.",
      askNote: "Ask for current Block B-1 prices and availability.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Rawalpindi Development Authority (RDA)" },
      { label: "Area", value: "4,735.90 Kanal" },
      { label: "Developer", value: "Faisal Town Group" },
      { label: "Location", value: "Sector F-18, Rawalpindi-Kohat Road" },
    ],
    statement:
      "Faisal Town Phase 1 is an RDA-approved housing society of about 4,735.90 Kanal in Sector F-18, beside the M-1 Motorway.",
    warning: "Confirm the approval on RDA's official list before buying.",
  },
  location: {
    intro:
      "In Sector F-18, on Rawalpindi-Kohat Road beside the M-1 Motorway. A mature society with developed blocks and possession.",
    driveTimes: [
      { time: "Beside", label: "M-1 Motorway" },
      { time: "On", label: "Rawalpindi-Kohat Road" },
      { time: "Ask", label: "Islamabad city centre" },
    ],
    nearby: ["Sector F-18", "M-1 Motorway", "Rawalpindi-Kohat Road", "Faisal Town Phase 2"],
    mapQuery: "Faisal Town Phase 1 Sector F-18 Islamabad",
  },
  masterPlan: {
    title: "Faisal Town Phase 1 Master Plan",
    description:
      "About 4,735.90 Kanal, with developed Blocks A, B and C and a new Block B-1 on installments. Residential and commercial plots across the layout.",
    glance: [
      { label: "Area", value: "4,735.90 Kanal" },
      { label: "Blocks", value: "A, B, C (developed), B-1 (new)" },
      { label: "Residential", value: "5 Marla - 1 Kanal" },
      { label: "Commercial", value: "50x60 - 90x80 ft" },
    ],
    blockMaps: ["Overall master plan", "Block A", "Block B", "Block C", "Block B-1"],
  },
  developer: {
    title: "Owner & Developer: Faisal Town Group",
    summary:
      "Faisal Town Phase 1 is developed by Faisal Town Group, whose other projects include Faisal Town Phase 2, Faisal Hills, Faisal Margalla City, Faisal Tower, Faisal Jewel, Faisal Heights and Sea Square. Chairman: Chaudhary Abdul Majeed; CEO: Chaudhary Zohair Ahmed.",
    facts: [
      { label: "Developer", value: "Faisal Town Group" },
      { label: "Chairman", value: "Chaudhary Abdul Majeed" },
      { label: "CEO", value: "Chaudhary Zohair Ahmed" },
    ],
    projects: [
      { label: "Faisal Town Phase 1", value: "Sector F-18, Islamabad" },
      { label: "Faisal Town Phase 2", value: "Thalian Interchange, M-2" },
      { label: "Faisal Hills", value: "Islamabad" },
      { label: "Faisal Margalla City", value: "Islamabad" },
      { label: "Faisal Tower", value: "Commercial" },
      { label: "Faisal Jewel", value: "Residential" },
      { label: "Faisal Heights", value: "Residential" },
      { label: "Sea Square", value: "Karachi" },
    ],
  },
  progress: {
    timeline: [
      { when: "Blocks A, B, C", update: "Developed; possession delivered" },
      { when: "Block B-1", update: "New plots on 30% down + 10 quarterly" },
    ],
  },
  facilities: [
    { title: "Security", text: "Gated community." },
    { title: "Mosques", text: "Mosques." },
    { title: "Utilities", text: "Water, gas, electricity." },
    { title: "Roads", text: "Wide roads." },
  ],
  costs: {
    rows: [
      { label: "Lump-sum discount (Block B-1)", value: "15%" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the block and plot number.",
      "Confirm dues with Faisal Town Group.",
      "Check RDA approval.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a block", text: "A, B, C (resale) or B-1 (installments)." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Ownership, dues and possession." },
      { title: "Pay", text: "Full payment or down payment + installments." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Faisal Town Phase 1 Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is Faisal Town Phase 1 approved?", a: "Yes, RDA approved. Confirm on RDA's official list." },
    { q: "Which blocks have possession?", a: "Blocks A, B and C. Block B-1 is new on installments." },
    { q: "What is the Block B-1 plan?", a: "30% down + 10 quarterly installments, or 15% off for lump sum." },
    { q: "Where is it?", a: "Sector F-18, on Rawalpindi-Kohat Road beside the M-1 Motorway." },
    { q: "Who is the developer?", a: "Faisal Town Group (Chairman: Chaudhary Abdul Majeed)." },
  ],
  disclaimer:
    "Information only, based on published prices checked November 2026. Prices and terms can change - confirm with Faisal Town Group and RDA before you pay.",
  seo: {
    title: "Faisal Town Phase 1 Islamabad Payment Plan 2026 | RDA",
    description:
      "Block B-1 5 Marla from PKR 80.2 lakh. Faisal Town Phase 1 Islamabad RDA approval, developed blocks A-C, Block B-1 plan and location. Book with Season Marketing.",
  },
});