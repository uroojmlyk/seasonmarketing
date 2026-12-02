// FILE PATH: lib/constants/societies/etihad-town-lahore.ts   (NEW)
// import { defineSociety, STANDARD_DOCUMENTS } from "./define";
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("etihad-town-lahore", {
  summary:
    "A four-phase LDA-approved community by Etihad Group / Union Developers on Raiwind Road, Jia Bagga Road and Chenab Road. Phase 1 is developed and lived in; Phase 4 has just launched on a 3-year plan.",
  plansPeriod: "Published plans 2024-2026",
  updated: "November 2026",
  heroFacts: [
    { label: "Phases", value: "4" },
    { label: "NOC", value: "LDA/DMP-I/1683" },
    { label: "Developer", value: "Union Developers / Etihad Group" },
    { label: "Phase 1", value: "564 Kanal, Raiwind Road" },
    { label: "Phase 2", value: "Jia Bagga Road" },
    { label: "Phase 3", value: "LDA approved" },
    { label: "Phase 4", value: "Chenab Road, 2026" },
    { label: "Families", value: "1,700 in Phase 1" },
    { label: "Motorway", value: "About 1 min" },
  ],
  caution:
    "No single official source covers all phases, so this page combines Zameen and dealer-published plans. Phase 4 prices exclude development charges. The LDA NOC LDA/DMP-I/1683 is cited for the project, so confirm which phase it covers with LDA.",
  planIntro: {
    title: "Each phase has its own plan",
    text: "Phase 1 sells mostly on cash; Phase 2 launched at 20% down + 8 quarterly; Phase 4 is a 3-year plan with 20% down, a ballot payment, balloons, 30 monthly installments and 20% on possession.",
  },
  blocks: [
    {
      id: "phase-1",
      name: "Phase 1 - Main Raiwind Road",
      kicker: "564 Kanal · developed",
      group: "Residential phases",
      sizes: "3 M - 1 K",
      payment: "2-year plan / cash",
      startsFrom: "80 lakh (3 M cash)",
      intro:
        "Phase 1 sits on Main Raiwind Road, about 3.5 km from Thokar Niaz Baig, on 564 Kanal of LDA-approved land. Residential sizes 3, 5, 10 Marla and 1 Kanal; commercial 2, 4 and 5 Marla. Each block has its own park; mosques in Blocks B and C.",
      tables: [
        {
          title: "Phase 1 - 2-year plan (160 ft main-road plots, limited)",
          columns: ["Plot size", "Total price (PKR)"],
          rows: [
            ["5 Marla", "13,000,000"],
            ["10 Marla", "24,500,000"],
            ["1 Kanal", "43,000,000"],
          ],
          note: "Premier Enclave 5 Marla example: 10% booking (1,300,000), 15% confirmation within 1 month (1,950,000), balance over 2 years.",
        },
        {
          title: "Phase 1 - cash prices (June 2025)",
          columns: ["Size", "Residential (PKR)", "Commercial (PKR)"],
          rows: [
            ["2 Marla", "-", "1.50 crore"],
            ["3 Marla", "80 lakh", "-"],
            ["4 Marla", "-", "2.50 to 3.00 crore"],
            ["5 Marla", "1.35 to 1.50 crore", "5.00 crore"],
            ["10 Marla", "2.50 to 3.00 crore", "-"],
            ["1 Kanal", "4.00 crore", "-"],
          ],
          note: "Dealer-published market prices.",
        },
      ],
    },
    {
      id: "phase-2",
      name: "Phase 2 - Jia Bagga Road",
      kicker: "Blocks A-D + Overseas",
      group: "Residential phases",
      sizes: "3 M - 1 K",
      payment: "20% down + 8 quarterly",
      startsFrom: "2,850,000 (launch)",
      intro:
        "Phase 2 on Jia Bagga Road, close to Ring Road. Reported over 95% developed with possession in Blocks A, B, C, D and the Overseas Block.",
      tables: [
        {
          title: "Phase 2 - launch plan (20% down + 8 quarterly)",
          columns: ["Plot size", "Total (PKR)", "Down 20%", "Quarterly x 8"],
          rows: [
            ["3 Marla", "2,850,000", "570,000", "285,000"],
            ["5 Marla", "3,950,000", "790,000", "395,000"],
            ["10 Marla", "7,500,000", "1,500,000", "750,000"],
            ["1 Kanal", "14,000,000", "2,800,000", "1,400,000"],
            ["Commercial 4 Marla", "12,000,000", "2,400,000", "1,200,000"],
            ["Commercial 5 Marla", "16,000,000", "3,200,000", "1,600,000"],
          ],
          note: "Launch rates, totals check (20% down + 8 x 10%). Phase 2 now trades on the open market (for example 10 Marla at 86 lakh listed).",
        },
        {
          title: "Later Etihad Town plan (Zameen guide)",
          columns: ["Plot size", "Down payment", "6 quarterly (each)", "2 yearly (each)", "Total (PKR)"],
          rows: [
            ["5 Marla", "2,448,500", "445,000", "938,250", "6,995,000"],
            ["10 Marla", "4,748,500", "890,000", "1,703,250", "13,495,000"],
          ],
          note: "Totals check. Ownership after one year, per source.",
        },
      ],
    },
    {
      id: "phase-3",
      name: "Phase 3",
      kicker: "LDA approved · under development",
      group: "Residential phases",
      sizes: "1 K, 2 K",
      payment: "Pre-launch plan",
      startsFrom: "Ask for plan",
      intro:
        "Phase 3 is behind LDA City near Jia Bagga Road, next to Phase 2, with 1 and 2 Kanal plots. Work reported in full swing (July 2026 update).",
      askNote: "The Phase 3 pre-launch plan was unveiled in June 2025, but the figures are not published in text. Ask for the current plan.",
    },
    {
      id: "phase-4",
      name: "Phase 4 - Chenab Road",
      kicker: "New launch · 3-year plan",
      group: "Residential phases",
      sizes: "5 M - 2 K",
      payment: "20/10/20/30/20",
      startsFrom: "5,900,000 (5 M)",
      intro:
        "Phase 4 is a new launch on Chenab Road next to Phases 2 and 3, with access to Pine Avenue and Jhelum Road; site reveal 8 September 2026. Introduced with Shahana Living.",
      tables: [
        {
          title: "Phase 4 - pre-launch plan (3 years)",
          columns: [
            "Plot size",
            "Total (PKR)",
            "Down 20%",
            "Ballot 10%",
            "Balloon x 4 (5% each)",
            "Monthly x 30 (1% each)",
            "Possession 20%",
          ],
          rows: [
            ["5 Marla", "5,900,000", "1,180,000", "590,000", "295,000", "59,000", "1,180,000"],
            ["10 Marla", "10,500,000", "2,100,000", "1,050,000", "525,000", "105,000", "2,100,000"],
            ["1 Kanal", "19,500,000", "3,900,000", "1,950,000", "975,000", "195,000", "3,900,000"],
            ["2 Kanal", "37,000,000", "7,400,000", "3,700,000", "1,850,000", "370,000", "7,400,000"],
          ],
          note: "Totals check (20 + 10 + 20 + 30 + 20 = 100%). Land price only, development charges extra. Corner / park-facing plots extra. Revised 21 July 2026.",
        },
      ],
    },
    {
      id: "commercial",
      name: "Commercial Plots",
      kicker: "4 to 8 Marla · 2 years",
      group: "Commercial",
      sizes: "4 - 8 M",
      payment: "Down + 6 qtr + 2 yearly",
      startsFrom: "22,495,000 (4 M)",
      intro: "Commercial plots on a 2-year plan (Zameen guide).",
      tables: [
        {
          title: "Commercial plan",
          columns: ["Plot size", "Down payment", "6 quarterly (each)", "2 yearly (each)", "Total (PKR)"],
          rows: [
            ["4 Marla", "4,499,000", "1,875,000", "3,373,000", "22,495,000"],
            ["5.3 Marla", "5,999,000", "2,495,000", "4,513,000", "29,995,000"],
            ["6 Marla", "6,599,000", "2,750,000", "4,948,000", "32,995,000"],
            ["8 Marla", "15,839,000", "6,350,000", "12,628,000", "79,195,000"],
          ],
          note: "Totals check.",
        },
      ],
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Lahore Development Authority (LDA)" },
      { label: "NOC / reference", value: "LDA/DMP-I/1683" },
      { label: "Phase 3", value: "LDA approved (per source)" },
      { label: "Phase 4", value: "Confirm status with developer" },
    ],
    statement: "Etihad Town is approved by LDA under reference LDA/DMP-I/1683, cited for the project and its Phase 2.",
    warning: "Check each phase's approval separately on LDA's list of approved schemes.",
  },
  location: {
    intro:
      "Phase 1 on Main Raiwind Road (about 3.5 km from Thokar Niaz Baig); Phases 2 to 4 around Jia Bagga Road, Pine Avenue and Chenab Road near the Ring Road Halloki Interchange.",
    driveTimes: [
      { time: "1 min", label: "Motorway" },
      { time: "3 min", label: "Canal Road / Wapda Town" },
      { time: "4 min", label: "Shaukat Khanum / Johar Town" },
      { time: "6 min", label: "Ring Road / Lake City" },
      { time: "25-30 min", label: "Allama Iqbal Airport" },
    ],
    nearby: ["Thokar Niaz Baig", "Union Town", "LDA City", "Lake City", "Kings Town", "Sheikh Zayed Palace", "Halloki Interchange"],
    mapQuery: "Etihad Town Lahore",
  },
  masterPlan: {
    title: "Etihad Town Master Plans",
    description:
      "Four phases, each with blocks, parks, mosques and commercial areas. Phase 2 has a 72-Kanal central park, Grand Jamia Mosque and community club.",
    glance: [
      { label: "Phase 1", value: "564 Kanal, Raiwind Road" },
      { label: "Phase 2", value: "Blocks A-D + Overseas" },
      { label: "Phase 3", value: "1 & 2 Kanal" },
      { label: "Phase 4", value: "5 M - 2 K" },
      { label: "Central park", value: "72 Kanal" },
    ],
    blockMaps: ["Phase 1", "Phase 2", "Phase 3", "Phase 4"],
  },
  developer: {
    title: "Owner & Developer: Etihad Group / Union Developers",
    summary:
      "Etihad Town is developed by Union Developers (Pvt) Ltd, part of Etihad Group, which started in real estate in 2004 and reports about 40 years in construction. The group has offices in Dubai and London for overseas buyers.",
    facts: [
      { label: "Developer", value: "Union Developers (Pvt) Ltd" },
      { label: "Group", value: "Etihad Group" },
      { label: "Started", value: "2004 (real estate)" },
      { label: "Helpline", value: "042-111-99-88-77" },
    ],
    projects: [
      { label: "Etihad Town Phases 1-4", value: "Lahore" },
      { label: "Union Town", value: "Pine Avenue, Lahore" },
      { label: "Liberty Lands", value: "Lahore" },
      { label: "Union Living / Union Luxury Apartments", value: "Lahore" },
      { label: "Etihad Garden", value: "Rahim Yar Khan" },
      { label: "Etihad Town", value: "Sialkot" },
      { label: "Construction works", value: "Sheikh Zayed Hospitals, LUMS & UCP campuses, Sukh Chayn Gardens" },
    ],
  },
  progress: {
    timeline: [
      { when: "Phase 1", update: "Developed; 1,700+ families; brands operating" },
      { when: "Phase 2", update: "Over 95% developed; possession in A-D & Overseas" },
      { when: "Phase 3", update: "Under active development (July 2026)" },
      { when: "Phase 4", update: "Launched; site reveal 8 Sep 2026" },
    ],
  },
  facilities: [
    { title: "Security", text: "Gated community, 24/7 security." },
    { title: "Parks", text: "72-Kanal central park; park in every block." },
    { title: "Mosque", text: "Grand Jamia Mosque." },
    { title: "Club", text: "Community club with pool, gym, restaurant." },
    { title: "Commercial", text: "Union Mall, 5-star hotel." },
    { title: "Utilities", text: "Underground electricity, sewerage, drainage." },
    { title: "Roads", text: "40 ft minimum carpeted roads, 150-160 ft main roads." },
    { title: "Schools", text: "LACAS and LGS nearby." },
  ],
  costs: {
    rows: [
      { label: "Development charges", value: "Phase 4: extra; others confirm" },
      { label: "Corner / park-facing", value: "Extra premium" },
      { label: "Transfer fee", value: "Confirm with developer" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the phase, block and plot number.",
      "Confirm dues with Etihad Town office.",
      "Check LDA approval for that phase.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a phase", text: "Phase 1 to 4." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Plan, NOC and dues." },
      { title: "Pay", text: "Down payment, then installments." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Etihad Town Lahore: Frequently Asked Questions",
  faq: [
    { q: "Is Etihad Town approved?", a: "Yes, LDA approved under LDA/DMP-I/1683. Confirm each phase on LDA's list." },
    { q: "Who develops it?", a: "Union Developers, part of Etihad Group." },
    { q: "Which phase is ready to live in?", a: "Phase 1, and most of Phase 2." },
    { q: "What does Phase 4 cost?", a: "From PKR 5.9 million for 5 Marla on a 3-year plan, excluding development charges." },
    { q: "Are commercial plots available?", a: "Yes, 4 to 8 Marla on a 2-year plan." },
  ],
  disclaimer:
    "Information only, based on published details for Etihad Town Phases 1 to 4 (Zameen area guides and dealer-published plans, checked November 2026). Prices and plans change often. Confirm with Etihad Town / Union Developers and LDA before you pay.",
  seo: {
    title: "Etihad Town Lahore Payment Plan 2026 | NOC, Map",
    description:
      "Phase 4 plots from PKR 59 lakh. Etihad Town Lahore payment plans, LDA NOC LDA/DMP-I/1683, location map and master plan. Book with Season Marketing.",
  },
});