// FILE PATH: lib/constants/societies/airport-green-garden-islamabad.ts   (REPLACE)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("airport-green-garden-islamabad", {
  summary:
    "An RDA-approved society on Kashmir Highway next to Top City-1 and close to the New Islamabad International Airport, with a 150 ft entrance road. Plots from 5 Marla to 1 Kanal, farmhouses and commercial plots on a 2-year plan.",
  plansPeriod: "Published 2-year plan (2020)",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "RDA approved" },
    { label: "Developer", value: "Airport Green Garden (Pvt) Ltd" },
    { label: "Location", value: "Kashmir Highway, next to Top City-1" },
    { label: "Main road", value: "150 ft" },
    { label: "Office", value: "Plot 24, G-11 Markaz" },
    { label: "Phone", value: "051-2364058-59" },
    { label: "Booking fee", value: "PKR 5,000" },
    { label: "Plan", value: "30% down, 2 years" },
    { label: "5 Marla (2020)", value: "PKR 32 lakh" },
  ],
  caution:
    "No official Sky Marketing page was available. Prices and the payment plan come from a June 2020 Zameen report - current market prices are higher. Confirm the RDA approval and today's price list with the developer before paying.",
  planIntro: {
    title: "30% down, 8 quarterly",
    text: "Pay 30% down and the rest in 8 quarterly installments over 2 years. Add 10% for corner, main-road or park-facing plots.",
  },
  blocks: [
    {
      id: "residential-plots",
      name: "Residential Plots",
      kicker: "5 Marla - 1 Kanal · 2-year plan",
      group: "Residential",
      sizes: "5, 8, 10 Marla, 1 Kanal",
      payment: "30% down + 8 quarterly",
      startsFrom: "3,200,000 (5 M)",
      intro:
        "Residential plots on a 2-year plan: 30% down payment and 8 quarterly installments. Block A is open (10 Marla listings at about 90 lakh).",
      tables: [
        {
          title: "Residential 2-year payment plan (published)",
          columns: ["Plot size", "Total (PKR)", "Down payment 30%", "Quarterly x 8", "Full payment price"],
          rows: [
            ["5 Marla", "3,200,000", "960,000", "280,000", "3,200,000"],
            ["8 Marla", "4,400,000", "1,320,000", "385,000", "4,400,000"],
            ["10 Marla", "5,500,000", "1,650,000", "481,250", "5,500,000"],
            ["1 Kanal", "9,500,000", "2,850,000", "831,250", "9,500,000"],
          ],
          note: "Check: 30% + 8 x 8.75% = 100%. Extra 10% for corner, main-road or park-facing plots. These are 2020 rates - current market prices are higher. Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "farmhouses",
      name: "Farmhouses",
      kicker: "2.6 - 2.9 crore",
      group: "Farmhouses",
      sizes: "Farmhouse",
      payment: "30% down, 2 years",
      startsFrom: "26,000,000",
      intro: "Farmhouse plots on 30% down and a 2-year plan.",
      tables: [
        {
          title: "Farmhouses (published)",
          columns: ["Type", "Price (PKR)"],
          rows: [
            ["Farmhouse", "26,000,000 - 29,000,000"],
          ],
          note: "30% down, 2-year plan. Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "commercial-plots",
      name: "Commercial Plots",
      kicker: "40x60 to 110x100 ft",
      group: "Commercial",
      sizes: "40x60 - 110x100 ft",
      payment: "30% down, 2 years",
      startsFrom: "37,300,000",
      intro: "Commercial plots on 30% down and a 2-year plan.",
      tables: [
        {
          title: "Commercial plots (published)",
          columns: ["Plot size (ft)", "Price (PKR)"],
          rows: [
            ["40 x 60", "37,300,000"],
            ["50 x 60", "46,600,000"],
            ["50 x 70 (main road)", "66,100,000"],
            ["110 x 100", "171,100,000"],
          ],
          note: "30% down, 2-year plan. Confirm current prices before payment.",
        },
      ],
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Rawalpindi Development Authority (RDA)" },
      { label: "Developer", value: "Airport Green Garden (Pvt) Ltd" },
    ],
    statement: "Published reports describe Airport Green Garden as RDA approved.",
    warning: "The NOC number was not published in the sources found - confirm it on RDA's official list.",
  },
  location: {
    intro:
      "On Kashmir Highway next to Top City-1, near the New Islamabad International Airport, with a 150 ft access road.",
    driveTimes: [
      { time: "Next to", label: "Top City-1" },
      { time: "4 min", label: "Top City-2 (by road)" },
      { time: "Near", label: "New Islamabad Airport" },
      { time: "Near", label: "M-1 / M-2 junction" },
    ],
    nearby: [
      "Top City-1",
      "Top City-2",
      "New Islamabad Airport",
      "Gandhara City",
      "Kashmir Highway",
    ],
    mapQuery: "Airport Green Garden Kashmir Highway Islamabad",
  },
  masterPlan: {
    title: "Airport Green Garden Master Plan",
    description:
      "Residential blocks, farmhouses, commercial plots, Sky-line apartments and community facilities planned around a 150 ft main road, on Kashmir Highway next to Top City-1. Block A is open.",
    glance: [
      { label: "Location", value: "Kashmir Highway, next to Top City-1" },
      { label: "Main road", value: "150 ft" },
      { label: "Residential", value: "5, 8, 10 Marla, 1 Kanal" },
      { label: "Commercial", value: "40x60 to 110x100 ft" },
    ],
    blockMaps: ["Overall master plan", "Residential Plots", "Farmhouses", "Commercial Plots"],
  },
  developer: {
    title: "Owner & Developer: Airport Green Garden (Pvt) Ltd",
    summary:
      "Airport Green Garden is developed by Airport Green Garden (Pvt) Ltd. It also announced Sky-line Apartments under the Naya Pakistan housing scheme. Office: Plot 24, Raja Haq Nawaz Plaza, G-11 Markaz. Phone: 051-2364058-59.",
    facts: [
      { label: "Developer", value: "Airport Green Garden (Pvt) Ltd" },
      { label: "Office", value: "Plot 24, G-11 Markaz" },
      { label: "Phone", value: "051-2364058-59" },
    ],
    projects: [{ label: "Airport Green Garden", value: "Kashmir Highway" }],
  },
  progress: {
    timeline: [
      { when: "2020", update: "Published 2-year payment plan" },
      { when: "Nov 2026", update: "Prices checked; current market higher than 2020 rates" },
    ],
  },
  facilities: [
    { title: "Access", text: "On Kashmir Highway next to Top City-1, near the new airport, with a 150 ft entrance road." },
    { title: "Security", text: "Gated with security." },
    { title: "Mosque", text: "Mosques in the society." },
    { title: "Education", text: "School sites." },
    { title: "Health", text: "Hospital / dispensary sites." },
    { title: "Parks", text: "Parks and green areas." },
    { title: "Commercial", text: "Commercial area." },
    { title: "Utilities", text: "Water, electricity, gas, sewerage." },
    { title: "Earthquake-safe", text: "EQRU-compliant design (per source)." },
  ],
  costs: {
    rows: [
      { label: "Booking fee", value: "PKR 5,000" },
      { label: "Corner / main-road / park-facing", value: "+10%" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the plot number and seller's CNIC.",
      "Confirm ownership and dues with Airport Green Garden (Pvt) Ltd.",
      "Check RDA approval status.",
      "Transfer at the society office with both parties present.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a plot", text: "Residential, farmhouse or commercial." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Ownership, dues and RDA status." },
      { title: "Pay & transfer", text: "30% down, then 8 quarterly installments." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Airport Green Garden Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is Airport Green Garden approved?", a: "Published reports say RDA approved. The NOC number was not published - confirm on RDA's official list." },
    { q: "Where is it?", a: "Kashmir Highway, next to Top City-1, near the New Islamabad International Airport." },
    { q: "What sizes are there?", a: "Residential 5, 8, 10 Marla, 1 Kanal; farmhouses; commercial 40x60 to 110x100 ft." },
    { q: "What is the payment plan?", a: "30% down, then 8 quarterly installments over 2 years. Add 10% for corner, main-road or park-facing." },
    { q: "What does a 5 Marla cost?", a: "Published 2020 rate is PKR 32 lakh; current market prices are higher. Confirm with the developer." },
  ],
  disclaimer:
    "Information only, based on published details and the June 2020 Zameen report for Airport Green Garden (checked November 2026). Prices and terms can change - confirm with the developer and RDA before you pay.",
  seo: {
    title: "Airport Green Garden Islamabad Payment Plan 2026 | RDA",
    description:
      "5 Marla (2020 rate) from PKR 32 lakh. Airport Green Garden Islamabad residential, farmhouse and commercial plots, RDA status and 2-year plan. Book with Season Marketing.",
  },
});