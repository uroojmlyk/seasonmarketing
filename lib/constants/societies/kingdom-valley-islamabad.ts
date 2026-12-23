// FILE PATH: lib/constants/societies/kingdom-valley-islamabad.ts   (REPLACE)
// Data: "Kingdom Valley Islamabad" PDF (plans dated Feb 2024, checked Nov 2026).
import { defineSociety } from "./define";

export default defineSociety("kingdom-valley-islamabad", {
  summary: "A housing society of about 15,000 kanals by Kingdom Group, near the New Islamabad International Airport and the M-2 Chakri Interchange, linked with the Naya Pakistan Housing Program. Plots on easy 4-year plans.",
  plansPeriod: "Plans as published on the site (dated Feb 2024)",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "PHATA, DRG/PHATA/2176-2021" },
    { label: "RDA", value: "Not approved" },
    { label: "Location", value: "Near M-2 Chakri Interchange & airport" },
    { label: "Owner", value: "Ghulam Hussain Shahid Sanpal" },
    { label: "Area", value: "About 15,000 Kanals" },
    { label: "Plot sizes", value: "3.5 Marla to 1 Kanal" },
    { label: "Book with", value: "PKR 125,000 (5 Marla)" },
    { label: "Plan", value: "4 years" },
  ],
  caution: "The society has a PHATA NOC but, per its own FAQ, is not RDA approved. The payment plans on kingdomvalleyislamabad.pk are images dated February 2024; the \"2025\" plan headings on its payment page are empty. The site looks like a marketing site rather than the developer's own. Confirm current prices with Kingdom Valley management and verify every file before paying.",
  planIntro: { title: "How the 4-year plan works", text: "A down payment (and for some blocks a confirmation payment), then 40 monthly and 8 half-yearly installments, plus a payment at balloting. Prices range from PKR 975,000 to PKR 13,000,000, per the site." },
  blocks: [
    {
      id: "general-block",
      name: "General Block",
      kicker: "Lowest prices · 4 years",
      group: "Residential blocks",
      sizes: "5, 8, 10 M, 1 K",
      payment: "4 years",
      startsFrom: "1,245,000 (5 M)",
      intro: "The main residential block with the society's most affordable plots, on a 4-year plan: down payment, 40 monthly and 8 half-yearly installments, and a payment at balloting.",
      tables: [
        {
          title: "4-year payment plan",
          columns: ["Plot size", "Total price", "Down payment", "40 monthly", "8 half-yearly", "At balloting"],
          rows: [
            ["5 Marla", "1,245,000", "125,000", "13,000", "50,000", "200,000"],
            ["8 Marla", "1,850,000", "185,000", "19,125", "75,000", "300,000"],
            ["10 Marla", "2,150,000", "215,000", "22,000", "81,875", "400,000"],
            ["1 Kanal", "3,500,000", "350,000", "30,000", "175,000", "550,000"],
          ],
          note: "All amounts in PKR. Totals check out.",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["5 Marla", "Residential"],
            ["8 Marla", "Residential"],
            ["10 Marla", "Residential"],
            ["1 Kanal", "Residential"],
          ],
        },
      ],
    },
    {
      id: "3-5-marla-residential",
      name: "3.5 Marla Residential",
      kicker: "New · from PKR 975,000",
      group: "Residential blocks",
      sizes: "3.5 M",
      payment: "Not published",
      startsFrom: "975,000 (per site)",
      intro: "The site lists a \"New 3.5 Marla Residential Payment Plan\" and says prices start at PKR 975,000, but the plan itself is not shown on the page.",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["3.5 Marla", "Residential"],
          ],
        },
      ],
      askNote: "No price is published for this. Ask us on WhatsApp and we send the current rate.",
    },
    {
      id: "heroes-block",
      name: "Heroes Block",
      kicker: "5 M - 1 K · 4 years",
      group: "Residential blocks",
      sizes: "5, 7, 10 M, 1 K",
      payment: "4 years",
      startsFrom: "1,900,000 (5 M)",
      intro: "A residential block on the same 4-year structure, with a confirmation payment.",
      tables: [
        {
          title: "4-year payment plan",
          columns: ["Plot size", "Total price", "Down payment", "8 half-yearly", "40 monthly", "Confirmation"],
          rows: [
            ["5 Marla", "1,900,000", "190,000", "105,000", "17,000", "190,000"],
            ["7 Marla", "2,400,000", "240,000", "127,000", "22,600", "240,000"],
            ["10 Marla", "3,100,000", "310,000", "155,000", "31,000", "310,000"],
            ["1 Kanal", "4,800,000", "480,000", "230,000", "50,000", "480,000"],
          ],
          note: "All amounts in PKR. Totals check out.",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["5 Marla", "Residential"],
            ["7 Marla", "Residential"],
            ["10 Marla", "Residential"],
            ["1 Kanal", "Residential"],
          ],
        },
      ],
    },
    {
      id: "executive-block-overseas",
      name: "Executive Block (Overseas)",
      kicker: "For overseas Pakistanis",
      group: "Residential blocks",
      sizes: "6, 8, 10 M, 1 K; 4, 8 M comm.",
      payment: "4 years",
      startsFrom: "1,340,000 (6 M)",
      intro: "The overseas executive block, with higher facilities and security than the rest of the society.",
      tables: [
        {
          title: "4-year payment plan - residential",
          columns: ["Plot size", "Total price", "Down payment", "40 monthly", "Confirmation", "8 half-yearly", "Balloting"],
          rows: [
            ["6 Marla", "1,340,000", "134,000", "12,000", "120,000", "50,750", "200,000"],
            ["8 Marla", "1,790,000", "179,000", "16,000", "150,000", "75,125", "220,000"],
            ["10 Marla", "2,190,000", "219,000", "19,000", "170,000", "50,750*", "260,000"],
            ["1 Kanal", "3,200,000", "320,000", "29,000", "200,000", "152,500", "300,000"],
          ],
          note: "All amounts in PKR. *As published; for the 10 Marla total to add up, each half-yearly payment would be 97,625.",
        },
        {
          title: "4-year payment plan - commercial",
          columns: ["Plot size", "Total price", "Down payment", "Confirmation", "40 monthly", "8 bi-annual", "Balloting"],
          rows: [
            ["4 Marla", "5,800,000", "580,000", "300,000", "56,500", "282,500", "400,000"],
            ["8 Marla", "11,520,000", "1,800,000", "500,000", "107,000", "542,500", "600,000"],
          ],
          note: "All amounts in PKR. Totals check out.",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["6 Marla", "Residential"],
            ["8 Marla", "Residential"],
            ["10 Marla", "Residential"],
            ["1 Kanal", "Residential"],
            ["4 Marla", "Commercial"],
            ["8 Marla", "Commercial"],
          ],
          note: "The site's master plan page lists 8, 12 and 16 Marla for this block; the payment plan shows 6, 8, 10 Marla and 1 Kanal.",
        },
      ],
    },
    {
      id: "elegant-villas-kingdom-villas",
      name: "Elegant Villas (Kingdom Villas)",
      kicker: "Built 5 Marla villas",
      group: "Residential blocks",
      sizes: "5 M villas",
      payment: "4 years",
      startsFrom: "11,000,000",
      intro: "5 Marla villas aiming to raise the bar for living in Islamabad, close to the theme park, hospitals, schools and the grand mosque.",
      tables: [
        {
          title: "4-year payment plan",
          columns: ["Size", "Total price", "Down payment", "Confirmation", "8 semi-annual", "48 monthly"],
          rows: [
            ["5 Marla villa", "11,000,000", "1,760,000", "1,760,000", "605,000", "55,000"],
          ],
          note: "All amounts in PKR. Totals check out (48 monthly installments).",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["5 Marla", "Villa"],
          ],
        },
      ],
    },
    {
      id: "general-commercial-plots",
      name: "General Commercial Plots",
      kicker: "2 - 8 Marla · 4 years",
      group: "Commercial",
      sizes: "2, 4, 8 M",
      payment: "4 years",
      startsFrom: "2,200,000 (2 M)",
      intro: "Commercial plots along the Main Boulevard and at the main entrance, with each block having direct access to retail zones.",
      tables: [
        {
          title: "4-year payment plan",
          columns: ["Plot size", "Total price", "Down payment", "At balloting", "8 half-yearly", "40 monthly"],
          rows: [
            ["2 Marla", "2,200,000", "300,000", "150,000", "50,000", "33,750"],
            ["4 Marla", "4,500,000", "650,000", "500,000", "118,750", "60,000"],
            ["8 Marla", "8,500,000", "1,200,000", "1,000,000", "237,000", "114,600*"],
          ],
          note: "All amounts in PKR. *As published, the 8 Marla installments add up to PKR 8,680,000, PKR 180,000 more than the total.",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["2 Marla", "Commercial"],
            ["4 Marla", "Commercial"],
            ["8 Marla", "Commercial"],
          ],
        },
      ],
    },
    {
      id: "valley-farm-houses",
      name: "Valley Farm Houses",
      kicker: "2 & 4 Kanal",
      group: "Farmhouses",
      sizes: "2, 4 K",
      payment: "4 years",
      startsFrom: "8,000,000 (2 K)",
      intro: "Farmhouses in a quiet core zone beside a water stream, for a calm lifestyle and as an investment.",
      tables: [
        {
          title: "4-year payment plan",
          columns: ["Plot size", "Total price", "Down payment", "Confirmation", "8 semi-annual", "40 monthly"],
          rows: [
            ["2 Kanal", "8,000,000", "800,000", "800,000", "515,000", "57,000"],
            ["4 Kanal", "14,000,000", "1,400,000", "1,400,000", "910,000", "98,000"],
          ],
          note: "All amounts in PKR. Totals check out.",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Type"],
          rows: [
            ["2 Kanal", "Farmhouse"],
            ["4 Kanal", "Farmhouse"],
          ],
        },
      ],
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Punjab Housing and Town Planning Agency (PHATA)" },
      { label: "Approval no.", value: "DRG/PHATA/2176-2021" },
      { label: "RDA approval", value: "No (per the site's FAQ)" },
      { label: "Government program", value: "Part of the Naya Pakistan Housing Program" },
      { label: "Master plan", value: "\"Implementation now at government level\"; official map revealed 15 April 2025" },
    ],
    statement: "The site says the PHATA NOC confirms the project is legal. It also states that Kingdom Valley is not approved by the RDA.",
    warning: "Check the PHATA approval number with PHATA and ask which part of the society it covers before paying.",
  },
  location: {
    intro: "On the M-2 near the Chakri Interchange and the New Islamabad International Airport, also reached from Rawalpindi Cadet College and Thalian Interchange. Links to Bahria Town and DHA.",
    driveTimes: [
      { time: "5 min", label: "Chakri Road" },
      { time: "~5 km", label: "Rawalpindi Ring Road" },
      { time: "15 min", label: "Kashmir (Srinagar) Highway" },
      { time: "15 min", label: "Adiala Road" },
      { time: "Close", label: "M-2 Motorway, Chakri Interchange" },
      { time: "Near", label: "New Islamabad International Airport" },
    ],
    nearby: ["Capital Smart City", "Blue World City", "Mumtaz City"],
    mapQuery: "Kingdom Valley Islamabad",
  },
  masterPlan: {
    title: "Kingdom Valley Master Plan",
    description: "About 15,000 kanals of residential, commercial, overseas, farmhouse and villa plots, with amusement parks, high-tech healthcare and modern infrastructure. The official master plan was revealed on 15 April 2025.",
    glance: [
      { label: "Area", value: "About 15,000 Kanals" },
      { label: "Official map", value: "Revealed 15 April 2025" },
      { label: "Mosques", value: "Grand mosque plus one in each block" },
    ],
    tables: [
      { title: "Plot categories on the master plan page", columns: ["Category", "Sizes"], rows: [["Residential", "3.5, 5, 8, 10 Marla, 1 Kanal"], ["Overseas Executive Block", "8, 12, 16 Marla"], ["Commercial", "2, 4, 8 Marla"], ["Farmhouses", "2, 4 Kanal (per payment plan)"], ["Villas", "5 Marla"]] },
    ],
    blockMaps: ["General Block", "3.5 Marla Residential", "Heroes Block", "Executive Block (Overseas)", "Elegant Villas (Kingdom Villas)", "General Commercial Plots", "Valley Farm Houses"],
  },
  developer: {
    title: "Owner & Developer: Kingdom Group",
    summary: "Ghulam Hussain Shahid Sanpal is the owner and developer, and the project's Chairman and CEO. Kingdom Valley is Kingdom Group's flagship project. The site says the team of engineers, architects, builders, planners and managers is known for well-coordinated projects, and aims for a modern lifestyle with good client service.",
    facts: [
      { label: "Owner, Chairman & CEO", value: "Ghulam Hussain Shahid Sanpal" },
      { label: "Group", value: "Kingdom Group" },
      { label: "Flagship project", value: "Kingdom Valley Islamabad" },
      { label: "Past projects", value: "Not listed on the site" },
    ],
    projects: [

    ],
    notes: ["The site spells the owner's name both \"Ghulam Hussain Shahid Sanpal\" and \"Ghulam Shahid Hussain Sanpal\".", "Pros: planned, well-equipped community; close to Rawalpindi, Islamabad and the airport; constant utilities (planned); easy 4-year payment plan; well-planned map with wide streets; room to expand (15,000 kanals); proper sewerage and waste disposal.", "Cons: infrastructure expected to take longer; prices seen as rising; not RDA approved.", "Naya Pakistan Housing Program: registration is online or at a NADRA e-Sahulat centre. Enter your CNIC, pay the PKR 250 fee (card or EasyPaisa), fill in the form with city, rooms and family size, and download the receipt. Loan forms are available at banks."],
  },
  progress: {
    timeline: [
      { when: "Nov 2023", update: "First balloting event; payment plan updates for all blocks" },
      { when: "Dec 2023", update: "5 Marla files price update; Kingdom Villas plan update" },
      { when: "Feb 2024", update: "Development status update; current payment plans issued" },
      { when: "May 2024", update: "Second balloting & first delivery date announced" },
      { when: "Apr 2025", update: "Official map revealed on 15 April 2025" },
    ],
  },
  facilities: [
    { title: "Secure & gated", text: "Boundary wall, guards and CCTV." },
    { title: "Grand Mosque", text: "Central grand mosque plus a mosque in each block." },
    { title: "Education", text: "Global School System, Superior College of Girls (Chakri Campus), Usman Institute of Higher Studies." },
    { title: "Hospitals", text: "Hospitals and clinics with modern technology." },
    { title: "Theme park", text: "Resident-only theme park with rides." },
    { title: "Utilities", text: "24/7 water, gas and electricity; underground wiring; sewerage and waste disposal." },
  ],
  costs: {
    rows: [
      { label: "Balloting", value: "Payment due at balloting (see each plan); first and second ballots held" },
      { label: "Possession / delivery", value: "First delivery date announced 2024; confirm the current status" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm with developer" },
    ],
    verifySteps: ["Open the official Kingdom Valley website and choose \"File Verification\".", "Enter the file's application number.", "Check the details shown; \"No Results\" means the number is not valid.", "Manual check: the serial number on the Rs 20 note attached at the end of the file should match the application number."],
  },
  booking: {
    steps: [
      { title: "Choose block & size", text: "Pick from the payment tables with Season Marketing." },
      { title: "Confirm price", text: "Get the current plan in writing from Kingdom Valley." },
      { title: "Verify the file", text: "Check the application number before paying." },
      { title: "Pay down payment", text: "Pay through official channels; keep the receipt." },
    ],
    documents: ["CNIC copy (NICOP for overseas)", "Next of kin's CNIC copy", "Passport-size photographs", "Payment receipt"],
  },
  faqTitle: "Kingdom Valley: Frequently Asked Questions",
  faq: [
    { q: "Who owns Kingdom Valley?", a: "Ghulam Hussain Shahid Sanpal, Chairman and CEO (Kingdom Group)." },
    { q: "Where is it?", a: "On the M-2 near the New Islamabad International Airport and Chakri Interchange, about 15 minutes from the Kashmir Highway." },
    { q: "Is it approved by the RDA?", a: "No, according to the site's own FAQ." },
    { q: "Is it approved by PHATA?", a: "Yes, NOC no. DRG/PHATA/2176-2021." },
    { q: "What plot types are there?", a: "Residential, commercial, farmhouse and villa plots." },
    { q: "Is the plan affordable?", a: "Plots are on a 4-year plan; a 5 Marla General Block plot is PKR 1,245,000 with PKR 125,000 down (2024 plan)." },
    { q: "Will there be utilities?", a: "The scheme aims to provide 24-hour water, power and gas." },
    { q: "Is there a block for overseas Pakistanis?", a: "Yes, the Overseas Executive Block." },
    { q: "Can I register for the Naya Pakistan scheme online?", a: "Yes, online or at a NADRA e-Sahulat centre." },
  ],
  disclaimer: "Information only, based on details published for Kingdom Valley Islamabad (official website, checked November 2026). Prices, approvals and terms can change, confirm with Kingdom Valley management and PHATA before you pay.",
  seo: {
    title: "Kingdom Valley Payment Plan 2026 | NOC, Map",
    description: "5 Marla from PKR 1,245,000. Kingdom Valley payment plan, PHATA approved · not RDA, location map and master plan. Book with Season Marketing.",
  },
});