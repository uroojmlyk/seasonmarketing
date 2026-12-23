// FILE PATH: lib/constants/societies/bahria-enclave-ii-islamabad.ts   (REPLACE)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("bahria-enclave-ii-islamabad", {
  summary:
    "A 1,180-kanal, CDA-approved Phase II of Bahria Enclave Islamabad, developed by Bahria Town (Pvt) Ltd on Angoori Road with direct access from the Murree Expressway, opposite Bahria Golf City. Includes Bahria Agro Farm Houses and Bahria Hills.",
  plansPeriod: "Published schedule 2021",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "CDA approved" },
    { label: "Developer", value: "Bahria Town (Pvt) Ltd" },
    { label: "Founder", value: "Malik Riaz Hussain" },
    { label: "Area", value: "1,180.04 Kanal" },
    { label: "Location", value: "Angoori Road, Murree Expressway" },
    { label: "Type", value: "Residential / Commercial / Farm" },
    { label: "Plot sizes", value: "5 Marla - 4 Kanal" },
    { label: "E-75", value: "8 min" },
    { label: "Serena Hotel", value: "19 min" },
  ],
  caution:
    "The society's NOC is CDA approved, but Bahria Town's founder and CEO face ongoing NAB cases, and NAB has frozen and auctioned some Bahria Town properties. Prices below are from a 2021 schedule - confirm current prices and status before any payment. Check the latest position before you invest.",
  planIntro: {
    title: "CDA-approved phase of Bahria Enclave",
    text: "Residential plots: down payment + profit, balance in installments. Agro Farm Houses: 3-year plan. Apartments and commercial: ask developer.",
  },
  blocks: [
    {
      id: "residential",
      name: "Residential Plots",
      kicker: "5 Marla to 4 Kanal",
      group: "Residential",
      sizes: "5, 8, 10 Marla, 1 Kanal, 4 Kanal",
      payment: "Down payment + profit + installments",
      startsFrom: "3,500,000 (5 M)",
      intro:
        "Five residential plot sizes, open for booking with an easy payment schedule.",
      tables: [
        {
          title: "Payment schedule (published 2021)",
          columns: ["Plot size", "Down payment", "Total amount", "Balance after down payment*"],
          rows: [
            ["5 Marla", "14 Lac + Profit", "35 Lac", "21 Lac"],
            ["8 Marla", "18 Lac + Profit", "50 Lac", "32 Lac"],
            ["10 Marla", "20 Lac + Profit", "64 Lac", "44 Lac"],
            ["1 Kanal", "25 Lac + Profit", "120 Lac", "95 Lac"],
            ["4 Kanal", "90 Lac + Profit", "390 Lac", "300 Lac"],
          ],
          note: "Profit is shown as an extra amount on top of the down payment; its amount is not published. Balance = total minus down payment, before profit; the number of installments is not published. Confirm current prices with the developer.",
        },
      ],
    },
    {
      id: "agro-farm-houses",
      name: "Bahria Agro Farm Houses",
      kicker: "110 × 200 ft · 3-year plan",
      group: "Farm Houses",
      sizes: "22,000 sq ft (2,444 sq yd)",
      payment: "3-year plan",
      startsFrom: "40,000,000",
      intro:
        "Farm house plots in Bahria Enclave II Phase II, with open views and an eco-friendly setting away from the city.",
      tables: [
        {
          title: "3-year payment plan",
          columns: ["Plot size", "Down payment", "Installment", "Total price"],
          rows: [
            ["110 × 200 ft", "10,000,000", "2,500,000", "40,000,000"],
          ],
          note: "All amounts in PKR. The schedule does not say how often the installment is paid; 30,000,000 balance ÷ 2,500,000 = 12 installments, i.e. quarterly over 3 years. Confirm with the developer.",
        },
      ],
    },
    {
      id: "apartments-commercial",
      name: "Apartments & Commercial Plots",
      kicker: "Ask developer",
      group: "Commercial",
      sizes: "Not published (35 commercial plots in CDA record)",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "Apartment and commercial plot sizes and payment plans are not published on the source page.",
      askNote: "Ask the developer for the current apartment and commercial schedule.",
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Capital Development Authority (CDA)" },
      { label: "Zone", value: "Zone IV, Sub Zone B" },
      { label: "Location", value: "Mouza Phulgran, Angoori Road" },
      { label: "Area", value: "1,180.04 Kanals" },
      { label: "Plots (CDA record)", value: "142 Residential, 35 Commercial" },
      { label: "Layout plan approved", value: "01-10-2011" },
      { label: "NOC issued", value: "01-10-2014 (completion period 5 years)" },
      { label: "Revised layout plan", value: "Approved by CDA, letter dated February 2021" },
    ],
    statement:
      "The NOC is duly approved by the CDA. With approvals in place, buyers can trust the scheme's legal status, which supports faster infrastructure development.",
    warning: "Always ask for the NOC and approval documents and verify them with the CDA before buying.",
  },
  location: {
    intro:
      "On the Murree Expressway (E-75). Green surroundings away from city pollution, reachable from any part of the twin cities within minutes. Address: Bahria Enclave-II, Phase-II, Mouza Phulgran, Angoori Road, Zone-IV, Sub Zone-B, Islamabad.",
    driveTimes: [
      { time: "8 min", label: "E-75 National Highway" },
      { time: "10 min", label: "Kashmir Road" },
      { time: "15 min", label: "Lake View Park Islamabad" },
      { time: "16 min", label: "Simli Dam Road" },
      { time: "19 min", label: "Serena Hotel / Quaid-e-Azam University" },
      { time: "23 min", label: "Murree Road Islamabad" },
    ],
    nearby: [
      "Bahria Enclave Islamabad",
      "Bahria Agro Farm Houses",
      "Bhara Kahu",
      "Park View City",
      "Bahria Golf City",
      "Bahria Golf Heights",
      "Green Enclave FGEHS",
      "Chattar Park",
      "Rawal Dam",
      "Murree Toll Plaza",
      "Sheraton Golf & Country Club",
      "Naya Pakistan Housing (NAPHDA) Islamabad",
    ],
    mapQuery: "Bahria Enclave II Islamabad Angoori Road",
  },
  masterPlan: {
    title: "Bahria Enclave II Master Plan",
    description:
      "Designed to modern international urban standards. About 80% of the road network is complete, gated community with 24/7 security, grand mosque built, Naya Pakistan Housing apartments planned, residential plots, apartments and commercial plots offered, possession ready to be allotted. Bahria Agro Farm Houses and Bahria Hills are part of Phase II.",
    glance: [
      { label: "Area", value: "1,180.04 Kanal" },
      { label: "Zone", value: "Zone IV, Sub Zone B" },
      { label: "Plots (CDA)", value: "142 Residential, 35 Commercial" },
      { label: "Roads", value: "About 80% complete" },
      { label: "Possession", value: "Ready to be allotted" },
    ],
    blockMaps: ["Overall master plan", "Residential area", "Agro Farm Houses"],
  },
  developer: {
    title: "Owner & Developer: Bahria Town (Pvt) Ltd",
    summary:
      "Bahria Enclave II is owned and developed by Bahria Town (Pvt) Ltd, founded by Malik Riaz Hussain, who is its Chairman; his son Ahmed Ali Riaz is the Chief Executive. The owners say they paid special attention to modern design and development to international standards.",
    facts: [
      { label: "Founder & Chairman", value: "Malik Riaz Hussain" },
      { label: "Chief Executive", value: "Ahmed Ali Riaz" },
      { label: "CEO (CDA scheme record)", value: "Mr. Ali Ahmad Riaz Malik" },
      { label: "Company", value: "Bahria Town (Pvt) Ltd" },
      { label: "Corporate head office", value: "Phase-II, Bahria Town, Rawalpindi - 051-5705602" },
    ],
    projects: [
      { label: "Bahria Town Rawalpindi / Islamabad", value: "First and largest township in the twin cities" },
      { label: "Bahria Town Lahore", value: "Large township in Lahore" },
      { label: "Bahria Town Karachi", value: "Mega township on the Karachi Superhighway" },
      { label: "Bahria Enclave Islamabad", value: "Phase I, near Bhara Kahu / Murree Expressway" },
      { label: "Bahria Golf City", value: "Golf-centred township on the Murree Expressway" },
      { label: "Bahria Agro Farm Houses & Bahria Hills", value: "Part of Bahria Enclave II Phase II" },
    ],
    notes: [
      "Vision: to build housing societies based on modern and fresh ideas, expertise and technology. Mission: to provide an innovative, quality lifestyle to residents at an unprecedented level. Philosophy: design and complete projects with quality at affordable cost for all classes, as seen in its projects in Islamabad, Rawalpindi, Lahore and Karachi.",
      "Awards (Asia Pacific International Property Awards, Kuala Lumpur, Malaysia): Highly Commended Leisure Interior, Best 5-Star Golf Development, Best 5-Star Leisure Architecture, Highly Commended Hi-Rise Architecture, Highly Commended Retail Interior.",
      "International media coverage: New York Times, Los Angeles Times, Kuwait Times, Gulf News, Eurasia Industry, The National, CNN, Newsweek.",
    ],
    statusNote:
      "NAB is pursuing corruption, land and money-laundering cases against Malik Riaz and his associates. In April 2026 the NAB chairman said Interpol had issued Red Notices for Malik Riaz and his son (not independently verified). NAB has frozen and auctioned some Bahria Town properties; in July 2026 Bahria Town asked for the auctions to be stopped. They have not been convicted of a criminal offence. Check the latest position before you invest.",
  },
  progress: {
    timeline: [
      { when: "2011", update: "Layout plan approved by CDA" },
      { when: "2014", update: "NOC issued (5-year completion period)" },
      { when: "Feb 2021", update: "Revised layout plan approved by CDA" },
      { when: "2025-26", update: "About 80% of road network complete; grand mosque built; possession ready to be allotted" },
    ],
  },
  facilities: [
    { title: "Eco-friendly", text: "A nature-close lifestyle with modern amenities." },
    { title: "Grand Mosque", text: "A modern Jamia mosque with up-to-date technology and architecture." },
    { title: "Water resources", text: "Water reservoirs and filtration plants for clean drinking water." },
    { title: "Graveyard", text: "A graveyard within the society." },
    { title: "Community centre", text: "For social activities and events." },
    { title: "Health", text: "Hospitals and clinics with a 24/7 emergency." },
    { title: "Education", text: "A large area reserved for a world-class education complex." },
    { title: "Commercial hub", text: "An all-in-one commercial area inside the society." },
    { title: "Security", text: "Gated, boundary wall, 24/7 CCTV and surveillance." },
    { title: "Roads", text: "Wide, well-planned carpeted boulevard, roads and walkways." },
    { title: "Parks", text: "Large areas reserved for parks, including a central theme park for children and elders." },
    { title: "Sports & club", text: "Sports complex (indoor & outdoor), club house and modern spa." },
    { title: "Utilities", text: "24/7 water, gas and electricity, underground electrification, sewerage and waste disposal." },
    { title: "Good to know", text: "Cons listed by the source: perception of high plot rates, the owner's ongoing NAB cases, and published prices that date from 2021." },
  ],
  costs: {
    rows: [
      { label: "Profit on down payment", value: "Amount not published" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the plot size and category, and make sure your funds match your purchase plan.",
      "After checking documents, visit the site to confirm the plot matches the papers.",
      "Confirm dues with Bahria Town office.",
      "Verify the CDA NOC documents.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Application form", text: "Fill out the booking application form carefully." },
      { title: "CNIC copies", text: "Attach CNIC copies of the applicant." },
      { title: "Down payment", text: "Pay by cheque or pay order in favour of \"Bahria Enclave II Islamabad\" (confirm with management)." },
      { title: "Submit", text: "Submit all documents and the payment, and collect your receipt." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Bahria Enclave II Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Is Bahria Enclave II approved and legal?", a: "Yes. Its NOC is approved by the Capital Development Authority (CDA)." },
    { q: "Who is the developer?", a: "Bahria Town (Pvt) Ltd." },
    { q: "Where is it located?", a: "On Angoori Road with direct access from the Murree Expressway, Zone-IV, Sub Zone-B, Islamabad, opposite Bahria Golf City." },
    { q: "What is the contact number?", a: "Bahria Enclave II helpline: 0800-00100." },
    { q: "Is it affordable?", a: "The installment plans are designed to balance luxury and affordability." },
  ],
  disclaimer:
    "Information only, based on details published for Bahria Enclave II (payment schedules from 2021) and news reports to November 2026. Prices, terms and the developer's legal position can change - confirm everything with Bahria Town and the CDA before you pay.",
  seo: {
    title: "Bahria Enclave II Islamabad Payment Plan 2026 | CDA NOC",
    description:
      "5 Marla plots from PKR 35 lakh. Bahria Enclave II Islamabad payment plans, CDA approval, location map and master plan. Book with Season Marketing.",
  },
});