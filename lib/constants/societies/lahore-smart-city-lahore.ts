// FILE PATH: lib/constants/societies/lahore-smart-city-lahore.ts   (NEW)
// import { defineSociety, STANDARD_DOCUMENTS } from "./define";
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("lahore-smart-city-lahore", {
  summary:
    "Pakistan's second smart city, by Future Development Holdings and Habib Rafiq (Pvt) Ltd, near the Kala Shah Kaku Interchange on the M-2 with Ring Road access. About 20,000 Kanal with Overseas, Executive and district zones.",
  plansPeriod: "Plans 2020-2022",
  updated: "November 2026",
  heroFacts: [
    { label: "Area", value: "About 20,000 Kanal" },
    { label: "NOC", value: "LDA (Feb 2021), NHA" },
    { label: "Developers", value: "FDHL & Habib Rafiq" },
    { label: "Consultant", value: "Surbana Jurong" },
    { label: "M-2", value: "4-5 min" },
    { label: "Airport", value: "15-20 min" },
    { label: "Possession", value: "Overseas Prime, Dec 2022" },
    { label: "Main boulevard", value: "200 ft" },
  ],
  caution:
    "The latest residential plan published in text is from March 2022; prices today are different. Development charges are extra. Confirm the current list and your block's status with FDHL.",
  planIntro: {
    title: "10% booking + 10% confirmation, then quarterly",
    text: "Pay 10% to book, 10% within 30 days, then 12 quarterly installments over 3 years. 10% rebate on lump sum; 5% on 50% payment. Membership fee PKR 20,000.",
  },
  blocks: [
    {
      id: "overseas-prime",
      name: "Overseas Prime",
      kicker: "Formerly Sectors A & B · possession",
      group: "Residential blocks",
      sizes: "5 M - 1 K",
      payment: "Resale",
      startsFrom: "Resale",
      intro:
        "Mixed residential and commercial with smart villas; possession ceremony 24 December 2022.",
      tables: [
        {
          title: "Overseas Prime sizes",
          columns: ["Type", "Size", "Dimensions (ft)"],
          rows: [
            ["Residential", "5 Marla", "25 x 45"],
            ["Residential", "7 Marla", "30 x 53"],
            ["Residential", "10 Marla", "35 x 65"],
            ["Residential", "20 Marla", "50 x 90"],
            ["Commercial", "4 Marla", "35 x 52"],
            ["Commercial", "8 Marla", "25 x 36 (as published)"],
            ["Commercial", "26 Marla", "50 x 111"],
          ],
          note: "Smart Villas: 10 Marla and 1 Kanal in Mediterranean, Contemporary and Georgian designs.",
        },
      ],
    },
    {
      id: "overseas-block",
      name: "Overseas Block (West, Central, East)",
      kicker: "5 Marla to 1 Kanal",
      group: "Residential blocks",
      sizes: "5 M - 1 K",
      payment: "20% down + 12 quarterly",
      startsFrom: "2,845,000 (5 M)",
      intro: "For overseas Pakistanis. Sizes 5, 7, 10, 12 Marla, 1 Kanal (2 Kanal coming).",
      tables: [
        {
          title: "Overseas Block - revised plan (3 years)",
          columns: ["Size", "Total (PKR)", "Down 10% + confirmation 10%", "Quarterly x 12"],
          rows: [
            ["5 Marla", "2,845,000", "569,000", "189,700"],
            ["10 Marla", "5,325,000", "1,065,000", "355,000"],
            ["1 Kanal", "8,490,000", "1,698,000", "566,000"],
          ],
          note: "Totals check. Reserved for overseas Pakistanis.",
        },
        {
          title: "Launch plan (2020, 3.5 years)",
          columns: ["Size", "Executive total", "Executive quarterly", "Overseas total", "Overseas quarterly"],
          rows: [
            ["5 Marla", "1,800,000", "102,800", "1,900,000", "108,500"],
            ["10 Marla", "3,300,000", "188,500", "3,400,000", "194,500"],
            ["1 Kanal", "5,400,000", "308,500", "5,500,000", "314,500"],
          ],
          note: "20% down + 14 quarterly.",
        },
      ],
    },
    {
      id: "executive-block",
      name: "Executive Block (West, Central, East)",
      kicker: "5 Marla to 1 Kanal",
      group: "Residential blocks",
      sizes: "3.5 M - 1 K",
      payment: "20% down + 12 quarterly",
      startsFrom: "2,685,000 (5 M)",
      intro: "For local buyers. Sizes 5, 7, 10, 12 Marla, 1 Kanal.",
      tables: [
        {
          title: "Executive Block - revised plan (3 years)",
          columns: ["Size", "Total (PKR)", "Down 10% + confirmation 10%", "Quarterly x 12"],
          rows: [
            ["5 Marla", "2,685,000", "537,000", "179,000"],
            ["10 Marla", "4,945,000", "989,000", "329,700"],
            ["1 Kanal", "8,050,000", "1,610,000", "536,700"],
          ],
          note: "Totals check. Effective 3 March 2022. Excludes development charges.",
        },
        {
          title: "3.5 Marla (20 x 40 ft) file plan",
          columns: ["Payment", "Amount (PKR)"],
          rows: [
            ["Total", "1,850,000"],
            ["Booking 20%", "370,000"],
            ["14 quarterly", "105,714 each"],
          ],
          note: "Totals check.",
        },
      ],
    },
    {
      id: "general-block",
      name: "General Block",
      kicker: "Affordable residential",
      group: "Residential blocks",
      sizes: "Various",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "Affordable residential plots with community mosque and store.",
      askNote: "Ask for the current General Block plan.",
    },
    {
      id: "commercial",
      name: "Commercial",
      kicker: "2.66 to 8 Marla",
      group: "Commercial & districts",
      sizes: "2.66 - 26 M",
      payment: "10% + 10% + 3 years",
      startsFrom: "895,000 booking",
      intro:
        "4 and 8 Marla (booking closed Aug 2021; resale), plus 2.66, 3.5 and 6 Marla launches at 10% down, 10% confirmation, 3-year quarterly plan.",
      tables: [
        {
          title: "Commercial booking amounts (published)",
          columns: ["Size", "Executive", "Overseas"],
          rows: [
            ["4 Marla", "895,000", "945,000"],
            ["8 Marla", "1,745,000", "1,795,000"],
          ],
          note: "Booking amounts only; 14 installments.",
        },
      ],
    },
    {
      id: "districts",
      name: "Districts",
      kicker: "Health · Sports · Education · Silicon Valley",
      group: "Commercial & districts",
      sizes: "-",
      payment: "-",
      startsFrom: "-",
      intro:
        "Healthcare District (500-bed hospital, Pink Ribbon MoU), Sports District, Education District, Silicon Valley and Theme Park. Apartments planned in Silicon Valley and Sports District.",
      askNote: "Booking for these districts is not announced.",
    },
  ],
  legal: {
    rows: [
      { label: "LDA", value: "NOC granted February 2021" },
      { label: "NHA", value: "NOC acquired" },
      { label: "Developers", value: "FDHL & Habib Rafiq (Pvt) Ltd" },
    ],
    statement:
      "Lahore Smart City received its LDA NOC in February 2021 and an NOC from the National Highway Authority.",
    warning: "Confirm the NOC letter on LDA's approved list.",
  },
  location: {
    intro:
      "Near Kala Shah Kaku Interchange on the Lahore-Islamabad Motorway (M-2), facing Lahore Ring Road, with M-11 on one side and GT Road on the other.",
    driveTimes: [
      { time: "4 min", label: "GT Road" },
      { time: "4-5 min", label: "M-2 Motorway" },
      { time: "10 min", label: "M-11 Sialkot Motorway" },
      { time: "15-20 min", label: "Allama Iqbal Airport" },
      { time: "22 min", label: "Ring Road L-20" },
    ],
    nearby: ["Kala Shah Kaku", "Shahdara", "Ferozewala", "Rana Town", "UET (KSK campus)"],
    mapQuery: "Lahore Smart City Kala Shah Kaku",
  },
  masterPlan: {
    title: "Lahore Smart City Master Plan",
    description:
      "Overseas Prime, Overseas (West/Central/East), Executive (West/Central/East), General Block and districts for health, sports, education, Silicon Valley and a theme park. Master plan by Surbana Jurong.",
    glance: [
      { label: "Area", value: "About 20,000 Kanal" },
      { label: "Blocks", value: "Overseas Prime, Overseas, Executive, General" },
      { label: "Districts", value: "Health, Sports, Education, Silicon Valley" },
      { label: "Boulevard", value: "200 ft" },
    ],
    blockMaps: ["Overall master plan", "Overseas Prime", "Overseas Block", "Executive Block"],
  },
  developer: {
    title: "Owner & Developer",
    summary:
      "A joint project of Future Development Holdings (FDHL), linked to China's CLIC and Engineering Dimensions, and Habib Rafiq (Pvt) Ltd, with Singapore's Surbana Jurong as consultant. The same group developed Capital Smart City Islamabad.",
    facts: [
      { label: "Developer", value: "Future Development Holdings (FDHL)" },
      { label: "Partner", value: "Habib Rafiq (Pvt) Ltd" },
      { label: "Consultant", value: "Surbana Jurong (Singapore)" },
      { label: "Design", value: "Sales gallery & mosque by DSA-Dubai" },
    ],
    projects: [
      { label: "Capital Smart City", value: "Islamabad" },
      { label: "Royal Orchard", value: "Sahiwal" },
      { label: "Royal Orchard", value: "Sargodha" },
      { label: "Habib Rafiq works", value: "Projects in Bahria Town and DHA" },
    ],
  },
  progress: {
    timeline: [
      { when: "2020", update: "Launched" },
      { when: "Feb 2021", update: "LDA NOC" },
      { when: "Dec 2022", update: "Possession in Overseas Prime" },
      { when: "April 2025", update: "Roads in Overseas & Executive under construction; reservoir and transformer installed" },
    ],
  },
  facilities: [
    { title: "Smart housing", text: "Eco-friendly homes, emergency power." },
    { title: "Security", text: "CCTV across the city." },
    { title: "Health", text: "Healthcare district, 500-bed hospital planned." },
    { title: "Sports", text: "Stadiums and fields." },
    { title: "Education", text: "Universities and colleges planned." },
    { title: "Commercial", text: "Along main boulevards." },
    { title: "Parks", text: "Theme park, bird park." },
    { title: "Roads", text: "200 ft boulevard with greenbelts." },
  ],
  costs: {
    rows: [
      { label: "Membership fee", value: "PKR 20,000" },
      { label: "Lump-sum rebate", value: "10%" },
      { label: "Development charges", value: "Extra" },
      { label: "Transfer fee", value: "Confirm" },
    ],
    verifySteps: [
      "Get the block and plot number.",
      "Confirm dues with FDHL.",
      "Check LDA NOC.",
      "Transfer at FDHL office.",
    ],
  },
  booking: {
    steps: [
      { title: "Fill the form", text: "Booking application." },
      { title: "Attach CNIC", text: "Copies of CNIC/NICOP." },
      { title: "Pay", text: "Down payment by pay order in favour of FDHL." },
      { title: "Receipt", text: "Submit documents, get receipt." },
    ],
    documents: [
      "Booking application form",
      "Two CNIC copies (NICOP for overseas)",
      "Two passport-size photographs",
      "Pay order / payment proof",
    ],
  },
  faqTitle: "Lahore Smart City: Frequently Asked Questions",
  faq: [
    { q: "Is it approved?", a: "LDA NOC in February 2021, plus NHA NOC. Confirm the letter on LDA's list." },
    { q: "Who are the developers?", a: "Future Development Holdings and Habib Rafiq." },
    { q: "Is there possession?", a: "Yes, in Overseas Prime since December 2022." },
    { q: "What sizes are there?", a: "3.5 Marla to 1 Kanal, villas and commercial." },
    { q: "What is the plan?", a: "10% + 10% then 12 quarterly over 3 years." },
  ],
  disclaimer:
    "Information only, based on published details for Lahore Smart City (Zameen, iRealProjects; checked November 2026). Plans are from 2020 to 2022. Confirm the current price list with Future Development Holdings and LDA before you pay.",
  seo: {
    title: "Lahore Smart City Payment Plan 2026 | NOC, Map",
    description:
      "Executive 5 Marla from PKR 26.85 lakh. Lahore Smart City payment plans, LDA and NHA NOC, M-2 location map. Book with Season Marketing.",
  },
});