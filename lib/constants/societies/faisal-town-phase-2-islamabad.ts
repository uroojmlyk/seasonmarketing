// FILE PATH: lib/constants/societies/faisal-town-phase-2-islamabad.ts   (NEW)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("faisal-town-phase-2-islamabad", {
  summary:
    "Built on the success of Faisal Town Islamabad by Faisal Town Group. On the Lahore-Islamabad M-2 Motorway at Thalian Interchange, near the new Islamabad International Airport and the Rawalpindi Ring Road. Estimated 80,000 Kanals, 5 Marla - 2 Kanal.",
  plansPeriod: "Published Nov 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "In progress (not RDA approved)" },
    { label: "Developer", value: "Faisal Town Group" },
    { label: "Owner", value: "Ch. Abdul Majeed" },
    { label: "Area", value: "Est. 80,000 Kanal" },
    { label: "Location", value: "Thalian Interchange (M-2)" },
    { label: "Type", value: "Residential / Commercial" },
    { label: "Plot sizes", value: "5 Marla - 2 Kanal" },
    { label: "Down payment", value: "From PKR 1,335,000" },
    { label: "Progress", value: "About 80% land leveled" },
  ],
  caution:
    "Important: Faisal Town Phase 2 is NOT yet approved by the RDA (Rawalpindi Development Authority); its NOC is in progress. This page is for information only. Prices as published in November 2026 - please confirm before any payment.",
  planIntro: {
    title: "Nine blocks, mixed plans",
    text: "From budget-friendly General Block to premium N Block. Some blocks are full payment; others offer easy installments (down payment + 18 quarterly, or down payment + 36 monthly).",
  },
  blocks: [
    {
      id: "general-block",
      name: "General Block",
      kicker: "Budget · easy installments",
      group: "Residential blocks",
      sizes: "5.56, 8, 10.89, 14.22 Marla, 1 Kanal, 2 Kanal",
      payment: "Easy installments",
      startsFrom: "Ask for current list",
      intro:
        "The most affordable block, close to Thalian Interchange, the M-2, the Ring Road and the airport.",
      askNote: "Ask for current General Block prices and plan.",
    },
    {
      id: "overseas-enclave",
      name: "Overseas Enclave",
      kicker: "Overseas Pakistanis · 18 quarterly",
      group: "Residential blocks",
      sizes: "5.56, 8, 10.89, 14.22 Marla, 1 Kanal, 2 Kanal",
      payment: "Down payment + 18 quarterly",
      startsFrom: "Ask for current list",
      intro:
        "Semi-developed plots next to Commercial District-II, close to the CBD. Book from abroad with your NICOP - Season Marketing handles the process for you.",
      askNote: "Ask for current Overseas Enclave prices and plan.",
    },
    {
      id: "model-block",
      name: "Model Block (Sectors O, P, Q, R)",
      kicker: "Choose exact plot · full payment",
      group: "Residential blocks",
      sizes: "5.56, 8, 10.89, 14.22 Marla, 1 Kanal, 2 Kanal",
      payment: "Full payment only",
      startsFrom: "Ask for current list",
      intro:
        "Full payment block where you can book a specific plot number - with an extra discount for doing so. PKR 20,000 registration fee is included in the price.",
      askNote: "Ask for current Model Block prices.",
    },
    {
      id: "education-city",
      name: "Education City",
      kicker: "From PKR 27.9 lakh",
      group: "Residential blocks",
      sizes: "5.56, 8, 10.89, 14.22 Marla, 1 Kanal, 2 Kanal",
      payment: "Full payment only",
      startsFrom: "2,790,000 (5.56 M)",
      intro:
        "A dedicated education zone on a 220-ft boulevard, beside Sports City and L Block. Planned with a university campus, teaching hospital, schools, mosques and parks.",
      askNote: "Ask for current Education City prices.",
    },
    {
      id: "i-block",
      name: "I Block",
      kicker: "Riverside · Margalla views · club",
      group: "Residential blocks",
      sizes: "5.56, 8, 10.89, 14.22 Marla, 1 Kanal, 2 Kanal",
      payment: "Full payment only",
      startsFrom: "2,790,000 (5.56 M)",
      intro:
        "A riverside block with Margalla Hills views and a 152-kanal community club, beside Commercial District West on the main boulevard.",
      askNote: "Ask for current I Block prices.",
    },
    {
      id: "l-block",
      name: "L Block",
      kicker: "Monthly plan · 3 years",
      group: "Residential blocks",
      sizes: "5.56, 8, 10.89, 14.22 Marla, 1 Kanal, 2 Kanal",
      payment: "13.35 lakh down + 3 years monthly",
      startsFrom: "1,335,000 (down payment)",
      intro:
        "Beside the M-2 Motorway on the main boulevard, next to Commercial District West. Book with a down payment and pay the rest monthly for 3 years - or pay all at once and save 20%.",
      tables: [
        {
          title: "L Block - monthly plan",
          columns: ["Plot size", "Down payment", "Monthly x 36", "Pay at once (20% off)"],
          rows: [
            ["5.56 Marla", "1,335,000", "Ask", "Ask"],
            ["8 Marla", "Ask", "Ask", "Ask"],
            ["10.89 Marla", "Ask", "Ask", "Ask"],
            ["14.22 Marla", "Ask", "Ask", "Ask"],
            ["1 Kanal", "Ask", "Ask", "Ask"],
            ["2 Kanal", "Ask", "Ask", "Ask"],
          ],
          note: "Down payment from PKR 1,335,000. Confirm the exact schedule with the developer.",
        },
      ],
    },
    {
      id: "sports-city",
      name: "Sports City",
      kicker: "From PKR 37.3 lakh",
      group: "Residential blocks",
      sizes: "8, 10.89, 14.22 Marla",
      payment: "Full payment (homes), 4-year (shops)",
      startsFrom: "3,730,000 (8 M)",
      intro:
        "Homes, parks and schools around a 271-kanal multipurpose sports complex. Home plots are full payment; shops come with a 4-year plan.",
      tables: [
        {
          title: "Home plots - full payment",
          columns: ["Plot size", "Price (PKR)"],
          rows: [
            ["8 Marla", "3,730,000"],
            ["10.89 Marla", "4,850,000"],
            ["14.22 Marla", "6,060,000"],
          ],
          note: "Shops 50x40: 4-year plan. Ask for the shop schedule.",
        },
      ],
    },
    {
      id: "m-block",
      name: "M Block",
      kicker: "Newest launch · March 2026",
      group: "Residential blocks",
      sizes: "Ask",
      payment: "Ask",
      startsFrom: "Ask",
      intro:
        "Launched in March 2026, next to N Block and Sector O (Model Block) on a 220-ft boulevard. Early buyers get launch pricing.",
      askNote: "Plot sizes and payment plan not yet published - ask the developer.",
    },
    {
      id: "n-block",
      name: "N Block",
      kicker: "Premium · beside CBD",
      group: "Residential blocks",
      sizes: "5, 8, 10, 14 Marla, 1 Kanal, 2 Kanal",
      payment: "Down + 36 monthly, or 20% off full",
      startsFrom: "Ask",
      intro:
        "Beside the CBD and the main boulevard, with direct M-2 access through Thalian Interchange.",
      askNote: "Ask for current N Block prices and plan.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Rawalpindi Development Authority (RDA)" },
      { label: "NOC status", value: "In progress (not RDA approved)" },
      { label: "Developer", value: "Faisal Town Group" },
      { label: "Owner & Chairman", value: "Ch. Abdul Majeed" },
      { label: "CEO", value: "Ch. Zohair Ahmed" },
    ],
    statement:
      "Faisal Town Phase 2 is NOT yet approved by the RDA. Its NOC is in progress. This page is for information only.",
    warning:
      "Confirm the NOC status with RDA and the developer before any payment. Prices as published in November 2026.",
  },
  location: {
    intro:
      "On the Lahore-Islamabad M-2 Motorway at Thalian Interchange, near the new Islamabad International Airport and the Rawalpindi Ring Road. The society sits on the Rawalpindi Ring Road (RRR) corridor with easy access towards the Margalla Hills.",
    driveTimes: [
      { time: "2 min", label: "Airport Avenue" },
      { time: "2 min", label: "Chakri Road" },
      { time: "4 min", label: "M-2 / Thalian Interchange" },
      { time: "4 min", label: "Thalian Road" },
      { time: "8 min", label: "Rawalpindi Ring Road" },
      { time: "8 min", label: "Islamabad-Rawalpindi Interchange" },
      { time: "9 min", label: "Girja Road" },
      { time: "11 min", label: "Srinagar Highway" },
      { time: "15 min", label: "M-1 Motorway (Peshawar)" },
    ],
    nearby: [
      "Islamabad International Airport",
      "Fatima Jinnah Women's University",
      "Capital Smart City",
      "Nova City",
      "Top City-1",
      "Mumtaz City",
      "Kingdom Valley",
      "Multi Gardens B-17",
      "CBR Phase 2",
      "Qurtaba City",
      "Al-Haram City",
      "F-17",
      "Jhangl Syedan",
      "Tarnol",
    ],
    mapQuery: "Faisal Town Phase 2 Thalian Interchange Islamabad",
  },
  masterPlan: {
    title: "Faisal Town Phase 2 Master Plan",
    description:
      "About 80,000 Kanals, growing to 100,000. Residential blocks, commercial districts, Sports City, Education City and wide boulevards in one planned layout. About 80% of the land is leveled, and the main boulevard is built and open.",
    glance: [
      { label: "Area", value: "Est. 80,000 Kanal (growing to 100,000)" },
      { label: "Blocks", value: "9 (General, Overseas, Model, Education, I, L, Sports, M, N)" },
      { label: "Residential", value: "5 Marla - 2 Kanal" },
      { label: "Progress", value: "80% leveled; main boulevard open" },
    ],
    blockMaps: [
      "Overall master plan",
      "General Block",
      "Overseas Enclave",
      "Model Block",
      "Education City",
      "I Block",
      "L Block",
      "Sports City",
      "M Block",
      "N Block",
    ],
  },
  developer: {
    title: "Owner & Developer: Faisal Town Group",
    summary:
      "Chaudhary Abdul Majeed is the owner of Faisal Town Phase 2 and the Chairman of Faisal Town Group, a major developer in Islamabad's real estate market. Under his leadership the group has become a reliable and trusted name for investment in Pakistan.",
    facts: [
      { label: "Owner & Chairman", value: "Ch. Abdul Majeed" },
      { label: "CEO", value: "Ch. Zohair Ahmed (son of the Chairman)" },
      { label: "Company", value: "Faisal Town Group (Pvt) Ltd" },
    ],
    projects: [
      { label: "Faisal Town Phase 1", value: "Sector F-18, Islamabad (RDA approved)" },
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
      { when: "2026", update: "Launched on M-2 Thalian Interchange" },
      { when: "Mar 2026", update: "M Block launched" },
      { when: "Nov 2026", update: "About 80% land leveled; main boulevard built and open; NOC in progress" },
    ],
  },
  facilities: [
    { title: "Security", text: "Gated entry & security." },
    { title: "Mosques", text: "Mosques." },
    { title: "Utilities", text: "Gas & water supply." },
    { title: "Parks", text: "Parks in every sector." },
    { title: "Education", text: "Schools & planned university." },
    { title: "Health", text: "Hospital & teaching hospital." },
    { title: "Club", text: "152-kanal community club." },
    { title: "Sports", text: "271-kanal sports complex." },
  ],
  costs: {
    rows: [
      { label: "Registration fee (Model Block)", value: "PKR 20,000 (included in price)" },
      { label: "Lump-sum discount", value: "Up to 20% (L Block, N Block)" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the block and plot number.",
      "Confirm dues with Faisal Town Group.",
      "Check NOC status with RDA.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Call or WhatsApp us", text: "We help you pick the right block and plot." },
      { title: "Fill the booking form", text: "We give you the form and help you fill it." },
      { title: "Pay the down payment", text: "At the developer's designated bank." },
      { title: "Submit your papers", text: "We follow up until your booking is confirmed." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Faisal Town Phase 2 Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is Faisal Town Phase 2 approved?", a: "Not yet. Its NOC is in progress with RDA. Confirm the status before paying." },
    { q: "What is the cheapest plot?", a: "Education City and I Block start at PKR 27.9 lakh (5.56 Marla)." },
    { q: "What is the lowest amount to start?", a: "Down payment from PKR 1,335,000 in L Block on a 3-year monthly plan." },
    { q: "Is there a discount?", a: "Up to 20% off for full payment in some blocks (L Block, N Block)." },
    { q: "Can I buy from abroad?", a: "Yes. Overseas Enclave is designed for overseas Pakistanis with NICOP; Season Marketing handles the process." },
  ],
  disclaimer:
    "Faisal Town Phase 2 does not yet have NOC approval from the RDA. This page is for general information, based on details published by the developer. Prices and terms can change; please confirm everything before you pay.",
  seo: {
    title: "Faisal Town Phase 2 Islamabad Payment Plan 2026 | NOC",
    description:
      "5.56 Marla from PKR 27.9 lakh, down payment from PKR 13.35 lakh. Faisal Town Phase 2 Islamabad 9 blocks, NOC status, location map and plans. Book with Season Marketing.",
  },
});