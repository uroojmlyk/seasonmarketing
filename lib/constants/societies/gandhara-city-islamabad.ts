// FILE PATH: lib/constants/societies/gandhara-city-islamabad.ts   (NEW)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("gandhara-city-islamabad", {
  summary:
    "A compact RDA-approved society of 400 Kanal next to Mumtaz City, close to the New Islamabad International Airport. Launched in 2015 by Gandhara Developers, with 5 to 9 Marla and 1 Kanal plots across river-named blocks.",
  plansPeriod: "Market prices Nov 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "RDA approved" },
    { label: "Area", value: "400 Kanal" },
    { label: "Developer", value: "Gandhara Developers" },
    { label: "Started", value: "2015" },
    { label: "Location", value: "Next to Mumtaz City" },
    { label: "Progress", value: "About 40%" },
    { label: "Blocks", value: "Jhelum, Chenab, Indus, Rehmat Ali, Nirvana" },
    { label: "Sizes", value: "5 Marla - 1 Kanal" },
    { label: "5 Marla", value: "PKR 25 lakh" },
  ],
  caution:
    "No official Sky Marketing page was available, so this uses published reports and 2026 listings. No official payment plan was found - prices are market ranges. Confirm the RDA approval and prices with Gandhara Developers.",
  planIntro: {
    title: "River-named residential blocks",
    text: "Plot sizes 5, 7, 9 Marla and 1 Kanal in river-named blocks. No installment schedule is published; plots trade on the open market.",
  },
  blocks: [
    {
      id: "jhelum-block",
      name: "Jhelum Block",
      kicker: "5, 7, 9 M, 1 K",
      group: "Residential blocks",
      sizes: "5, 7, 9 Marla, 1 Kanal",
      payment: "Market price",
      startsFrom: "25 lakh (5 M)",
      intro: "Residential block with 5 to 9 Marla and 1 Kanal plots.",
      tables: [
        {
          title: "Jhelum Block plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["5 Marla", "30 x 50"],
            ["7 Marla", "30 x 60"],
            ["9 Marla", "30 x 70"],
            ["1 Kanal", "-"],
          ],
          note: "Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "chenab-block",
      name: "Chenab Block",
      kicker: "5, 7, 9 M, 1 K",
      group: "Residential blocks",
      sizes: "5, 7, 9 Marla, 1 Kanal",
      payment: "Market price",
      startsFrom: "25 lakh (5 M)",
      intro: "Residential block; 8 Marla listed at about 88 lakh (2026).",
      tables: [
        {
          title: "Chenab Block plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["5 Marla", "30 x 50"],
            ["7 Marla", "30 x 60"],
            ["9 Marla", "30 x 70"],
            ["1 Kanal", "-"],
          ],
          note: "Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "indus-block",
      name: "Indus Block",
      kicker: "5, 7, 9 M, 1 K",
      group: "Residential blocks",
      sizes: "5, 7, 9 Marla, 1 Kanal",
      payment: "Market price",
      startsFrom: "25 lakh (5 M)",
      intro: "Residential block with 5 to 9 Marla and 1 Kanal plots.",
      tables: [
        {
          title: "Indus Block plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["5 Marla", "30 x 50"],
            ["7 Marla", "30 x 60"],
            ["9 Marla", "30 x 70"],
            ["1 Kanal", "-"],
          ],
          note: "Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "rehmat-ali-block",
      name: "Rehmat Ali Block",
      kicker: "5, 7, 9 M, 1 K",
      group: "Residential blocks",
      sizes: "5, 7, 9 Marla, 1 Kanal",
      payment: "Market price",
      startsFrom: "25 lakh (5 M)",
      intro: "Residential block with 5 to 9 Marla and 1 Kanal plots.",
      tables: [
        {
          title: "Rehmat Ali Block plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["5 Marla", "30 x 50"],
            ["7 Marla", "30 x 60"],
            ["9 Marla", "30 x 70"],
            ["1 Kanal", "-"],
          ],
          note: "Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "nirvana-block",
      name: "Nirvana Block",
      kicker: "Seen in listings",
      group: "Residential blocks",
      sizes: "5, 7, 9 Marla, 1 Kanal",
      payment: "Market price",
      startsFrom: "25 lakh (5 M)",
      intro: "Seen in listings; 7 Marla listed at about 1.1 crore (2026).",
      tables: [
        {
          title: "Nirvana Block plot sizes",
          columns: ["Plot size", "Dimensions (ft)"],
          rows: [
            ["5 Marla", "30 x 50"],
            ["7 Marla", "30 x 60"],
            ["9 Marla", "30 x 70"],
            ["1 Kanal", "-"],
          ],
          note: "Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "commercial",
      name: "Commercial",
      kicker: "5 & 7 Marla · towers",
      group: "Commercial",
      sizes: "5, 7 Marla + towers",
      payment: "Ask",
      startsFrom: "Ask for price",
      intro: "Commercial plots of 5 and 7 Marla plus vertical (high-rise) towers.",
      askNote: "Commercial prices and plans are not published - ask for the current list.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Rawalpindi Development Authority (RDA)" },
      { label: "Area", value: "400 Kanal" },
      { label: "Developer", value: "Gandhara Developers" },
    ],
    statement: "Published reports describe Gandhara City as RDA approved.",
    warning: "The NOC number was not published in the sources found - confirm it on RDA's official list.",
  },
  location: {
    intro: "Next to Mumtaz City, near the New Islamabad International Airport and the M-1/M-2 junction.",
    driveTimes: [
      { time: "Next to", label: "Mumtaz City" },
      { time: "Near", label: "New Islamabad Airport" },
      { time: "Nearby", label: "M-1 Motorway" },
    ],
    nearby: [
      "Mumtaz City",
      "Top City-1",
      "Airport Green Garden",
      "New Islamabad Airport",
      "M-1 Motorway",
    ],
    mapQuery: "Gandhara City Islamabad",
  },
  masterPlan: {
    title: "Gandhara City Master Plan",
    description:
      "400 Kanal in river-named residential blocks - Jhelum, Chenab, Indus and Rehmat Ali (Nirvana also seen in listings) - with commercial plots and vertical towers.",
    glance: [
      { label: "Area", value: "400 Kanal" },
      { label: "Blocks", value: "Jhelum, Chenab, Indus, Rehmat Ali, Nirvana" },
      { label: "Plot sizes", value: "5, 7, 9 Marla, 1 Kanal" },
      { label: "Commercial", value: "5 & 7 Marla, towers" },
    ],
    blockMaps: [
      "Overall master plan",
      "Jhelum Block",
      "Chenab Block",
      "Indus Block",
      "Rehmat Ali Block",
    ],
  },
  developer: {
    title: "Owner & Developer: Gandhara Developers",
    summary:
      "Gandhara City is developed by Gandhara Developers, who launched it in 2015.",
    facts: [
      { label: "Developer", value: "Gandhara Developers" },
      { label: "Owner / CEO", value: "Not published - confirm" },
      { label: "Launched", value: "2015" },
    ],
    projects: [{ label: "Gandhara City", value: "This society" }],
  },
  progress: {
    timeline: [
      { when: "2015", update: "Project launched" },
      { when: "Overall", update: "About 40% development (per published report)" },
    ],
  },
  facilities: [
    { title: "Security", text: "Gated community." },
    { title: "Mosque", text: "Mosque." },
    { title: "Parks", text: "Parks." },
    { title: "Commercial", text: "Commercial plots and towers." },
    { title: "Utilities", text: "Water, electricity, gas, sewerage." },
  ],
  costs: {
    rows: [
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm with developer" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the plot number and seller's CNIC.",
      "Confirm ownership and dues with Gandhara Developers.",
      "Check RDA approval status.",
      "Transfer at the society office with both parties present.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a plot", text: "Block and size." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Ownership, dues and RDA status." },
      { title: "Pay & transfer", text: "Full payment or agreed plan." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Gandhara City Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is Gandhara City approved?", a: "Published reports say it is RDA approved. The NOC number was not published, so confirm on RDA's official list." },
    { q: "How big is it?", a: "About 400 Kanal." },
    { q: "Where is it?", a: "Next to Mumtaz City, near the new airport." },
    { q: "What sizes are there?", a: "5, 7, 9 Marla and 1 Kanal; commercial 5 and 7 Marla." },
    { q: "What does a 5 Marla cost?", a: "About PKR 25-55 lakh (2026 market)." },
  ],
  disclaimer:
    "Information only, based on published details and 2026 listings for Gandhara City (checked November 2026). Prices, approvals and terms can change - confirm with Gandhara Developers and RDA before you pay.",
  seo: {
    title: "Gandhara City Islamabad Payment Plan 2026 | RDA Approved",
    description:
      "5 Marla from PKR 25 lakh. Gandhara City Islamabad plot sizes, RDA status, location map and master plan. Book with Season Marketing.",
  },
});