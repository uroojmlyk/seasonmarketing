// FILE PATH: lib/constants/societies/faisal-margalla-city-islamabad.ts   (NEW)
import { defineSociety } from "./define";

export default defineSociety("faisal-margalla-city-islamabad", {
  summary: "An RDA-approved society by Faisal Town Group, launched in 2018 on the main GT Road (N-5) next to Multi Gardens B-17, at the foothills of the Margalla Hills. Residential plots from 5 Marla to 1 Kanal and 140+ commercial plots.",
  plansPeriod: "Prices as published (2026)",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "RDA (also PHATA, per FAQ)" },
    { label: "Launched", value: "2018" },
    { label: "Location", value: "GT Road (N-5), next to B-17" },
    { label: "Owner", value: "Ch. Abdul Majeed" },
    { label: "Developer", value: "Faisal Town Group" },
    { label: "Blocks", value: "Block A" },
    { label: "Plots", value: "4,000+ residential, 140+ commercial" },
    { label: "Status", value: "Roads nearly complete" },
    { label: "Total area", value: "3,671.41 Kanal" },
  ],
  caution: "Prices are market ranges, not a payment plan. Check the NOC on RDA's website and confirm prices with Faisal Town Group before paying.",
  planIntro: {
    title: "",
    text: "",
    tables: [
      {
        title: "",
        columns: [
          "One block, five sizes",
          "All residential plots are in Block A. Prices below are 2026 market ranges; the developer offers booking plus monthly installments but has not published the schedule.",
        ],
        rows: [],
      },
    ],
  },
  blocks: [
    {
      id: "block-a-residential",
      name: "Block A - Residential",
      kicker: "5.56 Marla - 1 Kanal · 4,000+ plots",
      group: "Residential",
      sizes: "5.56, 8, 10.89, 14.22 M, 1 K",
      payment: "Market price / ask for plan",
      startsFrom: "7,500,000 (5.56 M)",
      intro: "The society has one block, Block A, with more than 4,000 plots. Plot cutting is complete and plots are ready for construction.",
      tables: [
        {
          title: "Residential plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["5.56 Marla", "25 × 50"],
            ["8 Marla", "30 × 60"],
            ["10.89 Marla", "35 × 70"],
            ["14.22 Marla", "40 × 80"],
            ["1 Kanal", "50 × 90"],
          ],
          note: "Marla sizes as stated by the source (based on a 225 sq ft marla).",
        },
        {
          title: "Price range (market, 2026)",
          columns: ["Plot size", "Price range (PKR)"],
          rows: [
            ["5.56 Marla", "7,500,000 - 9,000,000"],
            ["8 Marla", "10,000,000 - 12,000,000"],
            ["10.89 Marla", "11,000,000 - 13,000,000"],
            ["14.22 Marla", "13,500,000 - 16,000,000"],
            ["1 Kanal", "22,000,000 - 28,000,000"],
          ],
          note: "Market prices, subject to change. The source says a flexible plan with booking and monthly installments is offered, but publishes no schedule.",
        },
      ],
    },
    {
      id: "commercial-plots",
      name: "Commercial Plots",
      kicker: "140+ plots · easy installments",
      group: "Commercial",
      sizes: "Various",
      payment: "Low down payment + installments",
      startsFrom: "Ask for price",
      intro: "More than 140 commercial plots in various sizes, for local and multinational brands, on an easy plan with a low down payment and installments.",
      askNote: "Commercial plot sizes and the installment schedule are not published; ask for the current plan.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Rawalpindi Development Authority (RDA)" },
      { label: "Also", value: "PHATA approval (per source FAQ)" },
      { label: "Area", value: "3,671.41 Kanal" },
      { label: "Developer", value: "Faisal Town Group (Pvt) Ltd" },
    ],
    statement: "Faisal Town Group obtained the NOC from RDA, confirming the project's legitimacy and the safety of clients' investments.",
    warning: "The source advises checking the NOC status on RDA's official website before investing.",
  },
  location: {
    intro: "On the main GT Road (N-5), surrounded by Multi Gardens B-17, at the foothills of the Margalla Hills. Easy access via Margalla Avenue, Srinagar Highway and the M-1 Motorway.",
    driveTimes: [
      { time: "On", label: "Main GT Road N-5" },
      { time: "5 min", label: "Margalla Avenue" },
      { time: "15 min", label: "Taxila" },
      { time: "19 min", label: "M-1 Motorway" },
      { time: "27 min", label: "Fateh Jang Road" },
      { time: "28 min", label: "M-2 Motorway" },
      { time: "35 min", label: "Islamabad International Airport" },
      { time: "39 min", label: "Zero Point" },
      { time: "Nearby landmarks", label: "Multi Gardens B-17" },
      { time: "Faisal Hills", label: "HITEC University Taxila" },
      { time: "M-1 Motorway", label: "Islamabad International Airport" },
      { time: "Margalla Avenue", label: "Tarnol" },
    ],
    nearby: [],
  },
  masterPlan: {
    title: "Faisal Margalla City Master Plan",
    description: "",
    glance: [
      { label: "Area", value: "3,671.41 Kanal" },
      { label: "Blocks", value: "Block A" },
      { label: "Plots", value: "4,000+ residential; 140+ commercial" },
      { label: "Plot sizes", value: "5.56 Marla - 1 Kanal" },
    ],
    blockMaps: ["Block A"],
    tables: [
      {
        title: "",
        columns: [
          "3,671.41 Kanal in a single block, Block A, mixing residential sectors, commercial zones and recreation: parks, schools, medical facilities, wide roads, mosques and apartment sites.",
          "At a glance",
        ],
        rows: [],
      },
    ],
  },
  developer: {
    title: "Owner & Developer: Faisal Town Group",
    summary: "Faisal Margalla City is a project of Faisal Town Group (Pvt) Ltd, owned by chairman Chaudhary Abdul Majeed. With more than 12 years of experience, the group has delivered several well-planned communities across Pakistan, aiming at a luxury lifestyle and secure investment for local and overseas clients.",
    facts: [
      { label: "Owner", value: "Chaudhary Abdul Majeed" },
      { label: "Developer", value: "Faisal Town Group (Pvt) Ltd" },
      { label: "Experience", value: "12+ years (per source)" },
    ],
    projects: [
      { label: "Faisal Town Phase 1", value: "Rawalpindi-Kohat Road, F-18" },
      { label: "Faisal Town Phase 2", value: "Near Thalian Interchange, M-2" },
      { label: "Faisal Hills", value: "GT Road near Taxila" },
      { label: "Faisal Margalla City", value: "This society" },
      { label: "Faisal Residencia", value: "Housing society" },
      { label: "Faisal Tower", value: "Commercial building in Faisal Town" },
      { label: "Faisal Jewel", value: "Mixed-use towers in Faisal Hills" },
      { label: "Faisal Heights", value: "Project of the group" },
      { label: "Sea Square Islamabad", value: "Mixed-use in Multi Gardens B-17" },
    ],
  },
  progress: {
    timeline: [
      { when: "2018", update: "Launched by Faisal Town Group" },
      { when: "Roads", update: "Main boulevard, roads and streets nearly complete" },
      { when: "Plots", update: "Plot cutting complete; ready for construction" },
    ],
  },
  facilities: [
    { title: "Parks", text: "Lush green parks." },
    { title: "Education", text: "Educational institutes." },
    { title: "Health", text: "Medical facilities." },
    { title: "Roads", text: "Wide roads and streets." },
    { title: "Mosques", text: "Mosques across the society." },
    { title: "Apartments", text: "Apartment sites." },
    { title: "Commercial", text: "140+ commercial plots." },
  ],
  costs: {
    rows: [
      { label: "Installment plan", value: "Booking + monthly installments - ask for schedule" },
      { label: "Development charges", value: "[Confirm with developer]" },
      { label: "Transfer fee", value: "[Confirm with developer]" },
      { label: "Government taxes", value: "[Advance tax / stamp duty - confirm]" },
    ],
    verifySteps: [
      "Get the plot number and seller's CNIC.",
      "Confirm ownership and dues with Faisal Town Group.",
      "Check the RDA NOC on RDA's website.",
      "Transfer at the society office with both parties present.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a plot", text: "5.56 Marla to 1 Kanal, or commercial." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Ownership, dues and RDA status." },
    ],
    documents: [
      "Two passport-size photographs of the applicant",
      "Two CNIC copies of the applicant (NICOP for overseas)",
      "Two CNIC copies of the next of kin",
      "Proof of booking payment",
    ],
  },
  faqTitle: "Faisal Margalla City Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is Faisal Margalla City approved?", a: "Yes, the source says it has RDA and PHATA approvals." },
    { q: "Who owns it?", a: "Chaudhary Abdul Majeed, chairman of Faisal Town Group." },
    { q: "Where is it?", a: "On the main GT Road, next to Multi Gardens B-17 and Faisal Hills." },
    { q: "What plot sizes are there?", a: "5.56, 8, 10.89, 14.22 Marla and 1 Kanal, plus commercial plots." },
    {
      q: "Is there an installment plan?",
      a: "Yes, booking plus monthly installments; the schedule is not published.",
    },
  ],
  disclaimer: "Information only, based on details published for Faisal Margalla City (checked November 2026). Prices, approvals and terms can change, confirm with Faisal Town Group and RDA before you pay.",
  seo: {
    title: "Faisal Margalla City Payment Plan 2026 | NOC, Map",
    description: "Faisal Margalla City payment plan, NOC status, location map and master plan. Book with Season Marketing.",
  },
});