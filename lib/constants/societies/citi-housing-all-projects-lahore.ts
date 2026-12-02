// FILE PATH: lib/constants/societies/citi-housing-all-projects-lahore.ts   (NEW)
// import { defineSociety, STANDARD_DOCUMENTS } from "./define";
import { defineSociety,STANDARD_DOCUMENTS } from "./define";
const G = "Citi Housing societies";

export default defineSociety("citi-housing-all-projects-lahore", {
  summary:
    "Citi Housing (Pvt) Ltd develops planned societies in Gujranwala, Jhelum, Sialkot, Faisalabad, Kharian and Multan, plus Tower 21 apartments in Lahore. This page covers every project, each with its own plot sizes and payment plan.",
  plansPeriod: "Launch & published plans",
  updated: "November 2026",
  heroFacts: [
    { label: "Projects", value: "6 + Tower 21" },
    { label: "Developer", value: "Citi Housing (Pvt) Ltd" },
    { label: "Chairman", value: "Amer Malik" },
    { label: "CEO", value: "Zoaraiz Malik" },
    { label: "Since", value: "2011" },
    { label: "Gujranwala", value: "GDA approved" },
    { label: "Faisalabad", value: "FDA approved" },
    { label: "Multan", value: "MDA (Phase I)" },
    { label: "Kharian", value: "TMA approved" },
  ],
  caution:
    "Citi Housing has no housing society in Lahore. Its Lahore presence is Tower 21 and a transfer office in DHA Lahore. Several plans below are launch rates; Gujranwala and Sialkot are sold out on primary booking. Confirm current prices with Citi Housing.",
  planIntro: {
    title: "Each city has its own plan",
    text: "Plans range from 10% booking + 12 quarterly (Gujranwala launch) to a down payment + 36 monthly (Kharian). See each city below.",
  },
  blocks: [
    {
      id: "gujranwala",
      name: "Citi Housing Gujranwala",
      kicker: "GDA approved · about 7,777 Kanal · sold out",
      group: G,
      sizes: "5 M - 2 K",
      payment: "10% + 12 quarterly",
      startsFrom: "1,650,000 (launch)",
      intro:
        "The flagship, on GT Road along the Upper Chenab Canal. Phase 1 + extensions 5,760 Kanal, Phase 2 1,042 Kanal; Phase III blocks EE, FF, GG, HH. Fully developed with possession in most blocks; completely sold out.",
      tables: [
        {
          title: "Gujranwala launch plan",
          columns: ["Size", "Total (PKR)", "Booking 10%", "Quarterly x 12"],
          rows: [
            ["5 Marla", "1,650,000", "165,000", "123,750"],
            ["10 Marla", "2,950,000", "295,000", "221,750"],
            ["1 Kanal", "5,450,000", "545,000", "408,750"],
            ["2 Kanal", "9,950,000", "995,000", "746,250"],
          ],
          note: "Launch rates. For 10 Marla the source lists 221,750; 90% of 2,950,000 over 12 quarters is 221,250, so confirm the schedule. Market 2026: 1 Kanal 3.2 to 4 crore; 5 Marla about 52 lakh.",
        },
      ],
    },
    {
      id: "jhelum",
      name: "Citi Housing Jhelum",
      kicker: "GT Road · 14 blocks",
      group: G,
      sizes: "5 M - 2 K",
      payment: "Down + 10 quarterly",
      startsFrom: "2,475,000 (5 M)",
      intro:
        "On main GT Road, Jhelum. Blocks A to H, J, K, Overseas, Eiffel Tower, DD and Hyde Park. Residential 5 Marla to 2 Kanal; commercial 2 to 8 Marla. NOC approved.",
      tables: [
        {
          title: "Jhelum plan (2.5 years)",
          columns: ["Size", "Total (PKR)", "Down payment", "Quarterly x 10"],
          rows: [
            ["5 Marla", "2,475,000", "475,000", "200,000"],
            ["10 Marla", "4,450,000", "799,000", "365,100"],
            ["2 Kanal", "14,500,000", "1,440,000", "1,306,000"],
          ],
          note: "Totals check. Hyde Park Block from 24.75 lakh.",
        },
      ],
    },
    {
      id: "sialkot",
      name: "Citi Housing Sialkot",
      kicker: "Daska Road · about 1,000 acres",
      group: G,
      sizes: "5 M - 2 K",
      payment: "Down + 12 quarterly",
      startsFrom: "2,150,000 (5 M)",
      intro:
        "On Daska Road, Sialkot, with a gate to Sialkot Heavens on Eimanabad Road. Blocks A to H. Residential 5 Marla to 2 Kanal; commercial 3 and 5 Marla.",
      tables: [
        {
          title: "Sialkot General Block plan (3 years)",
          columns: ["Size", "Down payment", "Quarterly x 12", "Stated total"],
          rows: [
            ["5 Marla", "300,000", "154,000", "2,150,000"],
            ["10 Marla", "525,000", "285,000", "3,950,000"],
            ["1 Kanal", "850,000", "533,000", "7,250,000"],
            ["2 Kanal", "950,000", "205,000 (as published)", "9,350,000"],
          ],
          note: "Check: 5 M, 10 M and 1 K add up. The 2 Kanal installment is misprinted (it would total about 34 lakh). Market 2026: 5 Marla 45 to 85 lakh.",
        },
      ],
    },
    {
      id: "faisalabad",
      name: "Citi Housing Faisalabad",
      kicker: "FDA approved · Sargodha & Samundri Road",
      group: G,
      sizes: "5 M - 2 K",
      payment: "40/60 or 1 year",
      startsFrom: "3,500,000 (5 M)",
      intro:
        "At the M-4 / Sargodha Road junction, about 1 km from FDA City; Phase 2 also on Samundri Road. Phase I: Blocks A to C; Phase II: Blocks A to D. Residential 5 Marla to 2 Kanal; commercial 4 to 6 Marla.",
      tables: [
        {
          title: "Faisalabad (current offers)",
          columns: ["Offer", "Detail"],
          rows: [
            ["Launch", "3-year installments (2015-16)"],
            ["New 5 Marla", "40% on booking, 60% on possession"],
            ["Samundri Road 5 Marla", "3,500,000; 25% booking, 1-year plan"],
            ["Market", "1 Kanal about 1.75 to 2.5 crore"],
          ],
        },
      ],
    },
    {
      id: "kharian",
      name: "Citi Housing Kharian",
      kicker: "TMA approved · 10,000 to 14,000 Kanal",
      group: G,
      sizes: "5 M - 2 K",
      payment: "Down + 36 monthly",
      startsFrom: "2,450,000 (5 M)",
      intro: "On Main GT Road, Kharian. Sizes 5, 7, 8, 10 Marla, 1 and 2 Kanal.",
      tables: [
        {
          title: "Kharian plan",
          columns: ["Size", "Down payment", "Monthly x 36", "Total (PKR)"],
          rows: [
            ["5 Marla", "550,000", "52,777", "2,450,000"],
            ["7 Marla", "750,000", "69,444", "3,250,000"],
            ["10 Marla", "850,000", "100,000", "4,450,000"],
            ["1 Kanal", "1,400,000", "195,833", "8,450,000"],
          ],
          note: "Totals check with 36 monthly installments. 5% off on full payment; 10% for corner, park-facing or boulevard.",
        },
      ],
    },
    {
      id: "multan",
      name: "Citi Housing Multan",
      kicker: "MDA approved (Phase I) · Bosan Road",
      group: G,
      sizes: "5 M - 2 K",
      payment: "Down + 5 quarterly",
      startsFrom: "2,650,000 (5 M)",
      intro:
        "Near Bahauddin Zakariya University on Bosan Road. Phase I Blocks A to I. Residential 5 Marla to 2 Kanal; commercial 5 and 8 Marla.",
      tables: [
        {
          title: "Multan plan",
          columns: ["Size", "Total (PKR)", "Down payment", "Quarterly x 5"],
          rows: [
            ["5 Marla", "2,650,000", "1,450,000", "250,000"],
            ["10 Marla", "4,950,000", "2,675,000", "470,000"],
            ["1 Kanal", "8,950,000", "5,100,000", "790,000"],
            ["2 Kanal", "17,500,000", "9,550,000", "1,620,000"],
          ],
          note: "Check: the parts add up to 27, 50.25, 90.5 and 176.5 lakh, slightly above the totals. Commercial: 5 Marla 1.1 crore, 8 Marla 1.75 crore over 2 years.",
        },
      ],
    },
    {
      id: "tower-21",
      name: "Tower 21 (Lahore)",
      kicker: "Apartments",
      group: "Lahore",
      sizes: "Apartments",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "A premium apartment complex in Lahore by the same group.",
      askNote: "Ask for unit prices and plan.",
    },
  ],
  legal: {
    rows: [
      { label: "Gujranwala", value: "GDA, both phases" },
      { label: "Faisalabad", value: "FDA" },
      { label: "Multan", value: "MDA, Phase I; extension & Phase II pending" },
      { label: "Kharian", value: "TMA Kharian" },
      { label: "Jhelum", value: "NOC approved (authority not named)" },
      { label: "Sialkot", value: "Approved (authority not named)" },
    ],
    statement: "Each Citi Housing society is approved by its local development authority or TMA.",
    warning: "Confirm the approval of the exact phase and block you are buying in.",
  },
  location: {
    intro:
      "All projects sit on or near major highways: GT Road (Gujranwala, Jhelum, Kharian), Daska Road (Sialkot), M-4 / Sargodha Road (Faisalabad) and Bosan Road (Multan).",
    driveTimes: [
      { time: "On", label: "GT Road, Gujranwala" },
      { time: "On", label: "GT Road, Jhelum" },
      { time: "3 min", label: "GT Road, Kharian" },
      { time: "1 km", label: "FDA City, Faisalabad" },
      { time: "5 min", label: "Canal Road, Multan" },
    ],
    nearby: ["Gujranwala", "Jhelum", "Sialkot", "Faisalabad", "Kharian", "Multan", "Lahore (Tower 21)"],
    mapQuery: "Citi Housing Gujranwala",
  },
  masterPlan: {
    title: "Master Plans",
    description:
      "Each society has its own blocks, commercial hub, Citi Medicare, mosque, theme park and monuments such as a Trafalgar Square replica.",
    glance: [
      { label: "Gujranwala", value: "A - HH" },
      { label: "Jhelum", value: "A-K, Overseas, Hyde Park" },
      { label: "Sialkot", value: "A - H" },
      { label: "Faisalabad", value: "Ph I A-C; Ph II A-D" },
      { label: "Multan", value: "Ph I A - I" },
    ],
    blockMaps: ["Gujranwala", "Jhelum", "Sialkot", "Faisalabad", "Kharian", "Multan"],
  },
  developer: {
    title: "Owner & Developer: Citi Housing (Pvt) Ltd",
    summary:
      "Citi Housing (Pvt) Ltd started in 2011. Its chairman is Amer Malik (reported as son-in-law of Bahria Town chairman Malik Riaz) and its CEO is Zoaraiz Malik.",
    facts: [
      { label: "Chairman", value: "Amer Malik" },
      { label: "CEO", value: "Zoaraiz Malik" },
      { label: "Company", value: "Citi Housing (Pvt) Ltd" },
      { label: "Since", value: "2011" },
    ],
    projects: [
      { label: "Citi Housing Gujranwala", value: "First project" },
      { label: "Citi Housing Faisalabad", value: "Sargodha & Samundri Road" },
      { label: "Citi Housing Jhelum", value: "GT Road" },
      { label: "Citi Housing Sialkot", value: "Daska Road" },
      { label: "Citi Housing Kharian", value: "GT Road" },
      { label: "Citi Housing Multan", value: "Bosan Road" },
      { label: "Tower 21", value: "Apartments, Lahore" },
    ],
  },
  progress: {
    timeline: [
      { when: "Gujranwala", update: "Fully developed, sold out, families living" },
      { when: "Faisalabad", update: "Phase 1 possession; Phase 2 selling" },
      { when: "Sialkot", update: "Sold out at launch; F Block possession" },
      { when: "Jhelum", update: "New plots in Hyde Park, H and D Blocks" },
      { when: "Kharian", update: "Selling" },
      { when: "Multan", update: "Phase I selling; commercial ready for possession" },
    ],
  },
  facilities: [
    { title: "Health", text: "Citi Medicare." },
    { title: "Mosque", text: "Air-conditioned mosque." },
    { title: "Education", text: "Schools (for example Beaconhouse Citi campus)." },
    { title: "Shopping", text: "Citi Shopping Mart, commercial hubs." },
    { title: "Leisure", text: "Theme park, zoo, Opera Cinema, China Citi Restaurant." },
    { title: "Monuments", text: "Greek pillars, Trafalgar Square replica." },
    { title: "Power", text: "24/7 power, grid station." },
    { title: "Security", text: "24/7 guards and cameras." },
  ],
  costs: {
    rows: [
      { label: "Corner / park / boulevard", value: "+10% (Kharian)" },
      { label: "Full-payment discount", value: "5% (Kharian)" },
      { label: "Development charges", value: "Varies by city, confirm" },
      { label: "Transfer fee", value: "Confirm" },
    ],
    verifySteps: [
      "Confirm city, block and plot number.",
      "Check dues with Citi Housing.",
      "Check the local authority approval.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a city", text: "Six societies." },
      { title: "Visit", text: "Site visit with Season Marketing." },
      { title: "Book", text: "Down payment and form." },
      { title: "Installments", text: "As per that city's plan." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Citi Housing (All Projects): Frequently Asked Questions",
  faq: [
    { q: "Is there a Citi Housing in Lahore?", a: "No society. Only Tower 21 apartments and an office in DHA Lahore." },
    { q: "Who owns Citi Housing?", a: "Chairman Amer Malik; CEO Zoaraiz Malik." },
    { q: "Which project is ready to live in?", a: "Gujranwala is fully developed; parts of Faisalabad and Sialkot have possession." },
    { q: "Which is cheapest?", a: "Launch plans started from about PKR 16.5 lakh (Gujranwala); current offers vary." },
    { q: "Are plans available?", a: "Yes, each city has its own installment plan." },
  ],
  disclaimer:
    "Information only, based on published details for each Citi Housing project (Zameen and Graana area guides, checked November 2026). Many plans are launch-era rates. Confirm current prices with Citi Housing (Pvt) Ltd and the local authority before you pay.",
  seo: {
    title: "Citi Housing All Projects Payment Plans 2026",
    description:
      "Kharian 5 Marla from PKR 24.5 lakh. Citi Housing Gujranwala, Jhelum, Sialkot, Faisalabad, Multan plans, approvals and Tower 21 Lahore.",
  },
});