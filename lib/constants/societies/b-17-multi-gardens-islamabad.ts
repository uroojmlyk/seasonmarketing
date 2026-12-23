// FILE PATH: lib/constants/societies/b-17-multi-gardens-islamabad.ts   (REPLACE)
// Data: "B-17 Multi Gardens Islamabad" PDF (listings 11 to 20 Nov 2026, checked 22 Nov 2026).
import { defineSociety } from "./define";

const LISTING = ["Block", "Plot no.", "Street", "Price (PKR)", "Highlights"];

export default defineSociety("b-17-multi-gardens-islamabad", {
  summary:
    "CDA sector B-17 by Multi Professionals Cooperative Housing Society (MPCHS), at the foot of the Margalla Hills between GT Road and the M-1 Motorway. Plus Multi Gardens Phase 2 on Chakri Road, on a 5-year plan.",
  plansPeriod: "Listings updated 11 to 20 Nov 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "Developer", value: "MPCHS" },
    { label: "Phase 1 NOC", value: "CDA, issued 2008" },
    { label: "Revised layout", value: "CDA, 10 Mar 2022" },
    { label: "Zone", value: "Islamabad Zone II" },
    { label: "Access", value: "GT Road and M-1" },
    { label: "Blocks", value: "A to G, C1, Ext. 1 Block B" },
    { label: "Phase 2", value: "Chakri Road, 5-year plan" },
    { label: "Phase 2, 5 Marla down payment", value: "PKR 580,000" },
  ],
  caution:
    "b17.com.pk is a dealer's site (Advice Associates), not MPCHS's own. Phase 1 prices are dealer listings. The Phase 2 NOC is still pending, and its page copies text from a Lahore project. CDA issued MPCHS a show-cause notice on 20 Nov 2025 over converting park and public-building sites in Blocks A & B. Check the plot with MPCHS and CDA before paying.",
  planIntro: {
    title: "Two ways to buy",
    text: "Phase 1 (B-17): developed plots bought on resale, full payment, transferred through MPCHS. Phase 2 (Chakri Road): new plots on a 5-year plan: down payment, then 20 quarterly installments, or a lump sum with 20% off.",
  },
  blocks: [
    {
      id: "phase-2",
      name: "Multi Gardens Phase 2",
      kicker: "New · 5-year plan",
      group: "Multi Gardens Phase 2 (new)",
      sizes: "5, 8, 10, 14 Marla, 1, 2 Kanal",
      payment: "5 years, 20 quarterly",
      startsFrom: "3,080,000 (5 Marla)",
      intro:
        "An upcoming mega residential project by the Multi Housing Group on main Chakri Road, opposite Faisal Town Phase 2, among the first projects at Chakri Interchange when entering from Rawalpindi. Booking is first come, first served.",
      tables: [
        {
          title: "5-year registration payment plan (cost of plot)",
          columns: ["Plot size", "Total price", "Down payment", "20 quarterly installments", "Lump sum after 20% discount"],
          rows: [
            ["5 Marla", "3,080,000", "580,000", "125,000", "2,470,000"],
            ["8 Marla", "4,180,000", "680,000", "175,000", "3,350,000"],
            ["10 Marla", "5,480,000", "780,000", "235,000", "4,380,000"],
            ["14 Marla", "6,780,000", "880,000", "295,000", "5,430,000"],
            ["1 Kanal", "8,980,000", "1,080,000", "395,000", "7,180,000"],
            ["2 Kanal", "16,980,000", "1,680,000", "765,000", "13,580,000"],
          ],
          note: "All amounts in PKR. Down payment plus 20 quarterly installments equals the total price for every size (checked). Lump-sum prices are 20% off, rounded. This is the cost of the plot only: development charges are likely extra, so confirm.",
        },
        {
          title: "Plot sizes",
          columns: ["Plot size", "Area (as printed)", "Type in site text"],
          rows: [
            ["5 Marla", "139 sq yd", "Residential"],
            ["8 Marla", "200 sq yd", "Residential"],
            ["10 Marla", "273 sq yd", "Residential"],
            ["14 Marla", "356 sq yd", "Not in text"],
            ["1 Kanal", "500 sq yd", "Commercial (per text)"],
            ["2 Kanal", "1,000 sq yd", "Commercial (per text)"],
          ],
          note: "The site text says 5, 8 and 10 Marla residential and 1 and 2 Kanal commercial; the plan also lists 14 Marla.",
        },
      ],
      askNote: "The Phase 2 NOC is still pending. Check it with MPCHS and CDA before you pay.",
    },
    {
      id: "phase-1",
      name: "B-17 Multi Gardens Phase 1",
      kicker: "Developed · resale plots",
      group: "B-17 Phase 1 (developed)",
      sizes: "5, 7, 8, 10 Marla, 1 Kanal",
      payment: "Resale, full payment",
      startsFrom: "8,500,000 (resale)",
      intro:
        "The original B-17 sector on GT Road and the M-1, in Blocks A to G. Plots here are bought on resale from owners. The tables show every plot the source site lists for sale.",
      tables: [
        {
          title: "Price range by block",
          columns: ["Block", "Sizes in current listings", "Price range listed (PKR)"],
          rows: [
            ["C", "10 and 20 Marla", "19,500,000 to 45,000,000"],
            ["C1", "10 Marla", "24,000,000"],
            ["D", "20 Marla (open file)", "14,500,000"],
            ["E", "7, 8 and 10 Marla", "11,000,000 to 23,000,000"],
            ["F", "5, 7 and 8 Marla", "8,500,000 to 12,000,000"],
            ["A, B, Ext. 1 Block B, G", "None listed now", "Ask for price"],
          ],
          note: "Blocks from the site's key plan. \"None listed now\" does not mean the block has no plots.",
        },
        {
          title: "5 Marla plots for sale",
          columns: LISTING,
          rows: [
            ["F", "2075", "66", "12,000,000", "Near schools and healthcare; peaceful planned block"],
            ["F", "2471", "75", "10,500,000", "Easy approach from main boulevards and M-1 / GT Road"],
          ],
          note: "Last updated on the site: 17 Nov 2026.",
        },
        {
          title: "7 Marla plots for sale",
          columns: LISTING,
          rows: [
            ["E", "683", "32", "18,500,000", "Corner plot with extra land; dual-side ventilation"],
            ["E", "968", "44", "18,500,000", "Corner with extra land; double road access"],
            ["F", "1085", "36", "8,500,000", "Compact size; wide carpeted street"],
          ],
          note: "Last updated on the site: 20 Nov 2026.",
        },
        {
          title: "8 Marla plots for sale",
          columns: LISTING,
          rows: [
            ["E", "683", "32", "18,000,000", "Corner with extra land; possession-ready, map can be submitted"],
            ["F", "3976", "120", "8,500,000", "Confirm physical possession before buying"],
          ],
          note: "Last updated on the site: 17 Nov 2026.",
        },
        {
          title: "10 Marla plots for sale",
          columns: LISTING,
          rows: [
            ["C", "2092", "87", "19,500,000", "Corner plot; open frontage on two sides"],
            ["C1", "581", "46", "24,000,000", "Near markets, parks, mosques"],
            ["E", "1905", "44", "13,000,000", "Near M-1 interchange; Margalla Avenue / GT Road"],
            ["E", "2780", "118", "23,000,000", "Near main boulevard and Block E commercial"],
            ["E", "3158", "45D", "11,000,000", "Underground utilities; carpeted roads"],
          ],
          note: "Last updated on the site: 13 Nov 2026.",
        },
        {
          title: "20 Marla (1 Kanal) plots for sale",
          columns: LISTING,
          rows: [
            ["C", "767", "38", "45,000,000", "Near community playground"],
            ["D", "2318D", "80", "14,500,000", "Open file (no plot number allotted on ground)"],
          ],
          note: "Last updated on the site: 11 Nov 2026.",
        },
      ],
    },
    {
      id: "apartments-shops-villas",
      name: "Apartments, Shops & Villas on Installments",
      kicker: "No details published",
      group: "B-17 Phase 1 (developed)",
      sizes: "Not published",
      payment: "Not published",
      startsFrom: "Not published",
      intro: "The site has pages for B-17 apartments, shops and residential villas on installments, but they show no units, sizes or prices.",
      askNote: "No apartment, shop or villa plan is published. Ask us and we will get the current list for you.",
    },
  ],
  legal: {
    rows: [
      { label: "Phase 1 layout plan", value: "Approved 27 Sep 2006: 7,673 Kanal, sectors A-17, B-17, B-18" },
      { label: "Phase 1 NOC", value: "Issued by CDA, 2008" },
      { label: "Revised layout, Blocks A & B", value: "Approved 10 Mar 2022: 4,815.75 Kanal" },
      { label: "CDA notice", value: "Show-cause notice, 20 Nov 2025 (park and public-building sites)" },
      { label: "\"Multi Gardens Phase-II\" on CDA list", value: "GT Road, 4,480 Kanal; layout plan 2008, NOC 2010" },
      { label: "Phase 2 on Chakri Road", value: "NOC pending (the site says CDA \"soon\")" },
    ],
    statement:
      "The site says layout plans are approved under CDA rules and regulations. Some blocks' layouts are approved by the RDA, as parts of the society lie outside Islamabad. It also says the Phase 2 management has completed its NOC paperwork and that the NOC will be approved soon.",
    warning:
      "The \"Multi Gardens Phase-II\" on CDA's list is on GT Road; the Phase 2 on this page is on Chakri Road. Ask MPCHS which approval covers the plot you buy.",
  },
  location: {
    intro:
      "At the foot of the Margalla Hills in Zone II of Islamabad. The society touches both GT Road and the Peshawar-Islamabad Motorway (M-1). The airport, University Town and Blue World City are a few kilometres away. Phase 2 is on main Chakri Road, opposite Faisal Town Phase 2, at Chakri Interchange when entering from Rawalpindi.",
    driveTimes: [
      { time: "On", label: "GT Road, Gates A & B" },
      { time: "Beside", label: "Peshawar-Islamabad Motorway (M-1)" },
      { time: "South", label: "Margalla Road" },
      { time: "North", label: "Margalla Hills" },
      { time: "Few km", label: "Islamabad International Airport" },
      { time: "Zone II", label: "Islamabad Capital Territory" },
    ],
    nearby: ["University Town", "Blue World City", "Faisal Margalla City", "Faisal Town Phase 2 (near Phase 2)"],
    mapQuery: "B-17 Multi Gardens Islamabad",
  },
  masterPlan: {
    title: "B-17 Key Plan & Block Maps",
    description:
      "The key plan shows the Margalla Hills to the north, GT Road to the east, Margalla Road to the south and the M-1 (Peshawar-Lahore) to the west. The society covers sectors A-17, B-17 and B-18, over more than 16,000 Kanal per the site.",
    glance: [
      { label: "Sectors", value: "A-17, B-17, B-18" },
      { label: "Area (per the site)", value: "More than 16,000 Kanal" },
      { label: "Blocks", value: "A, B, Ext. 1 B, C, C1, D, E, F, G" },
      { label: "Phase 2", value: "Main Chakri Road" },
    ],
    tables: [
      {
        title: "Blocks on the key plan",
        columns: ["Block", "Where"],
        rows: [
          ["A", "East, beside GT Road; north part"],
          ["B", "East, beside GT Road; south to Margalla Road"],
          ["Ext. 1 Block B", "Small extension west of Block A"],
          ["C", "Centre-south, on Margalla Road"],
          ["C1", "Centre, north of Block C"],
          ["D", "West-centre, beside the M-1"],
          ["E", "Centre-west, below the Margalla Hills"],
          ["F", "North-west, beside the M-1"],
          ["G", "Far north-west"],
        ],
      },
    ],
    blockMaps: ["Block A", "Block B", "Block C & C1", "Block D", "Block E", "Block F & G", "Multi Gardens Phase 2"],
  },
  developer: {
    title: "Owner & Developer: MPCHS",
    summary:
      "B-17 is created by Multi Professionals Cooperative Housing Society (MPCHS), registered under the Cooperative Societies Act 1925. Multi Gardens was inaugurated in 2004, but the society goes back to its first project, Islamabad Gardens in E-11/3, in 1989, followed by E-11/1 in 2001. Phase 2 is presented by the Multi Housing Group of Companies; the site calls it one of \"Mr Majeed's projects\".",
    facts: [
      { label: "Owner / developer", value: "Multi Professionals Cooperative Housing Society (MPCHS)" },
      { label: "General Secretary (CDA record)", value: "Chaudhry Zafar Ali" },
      { label: "Office (CDA record)", value: "Plaza 12-B/1, G-8 Markaz, Islamabad" },
      { label: "Website", value: "mpchs.org" },
      { label: "Plots in B-17", value: "About 9,000 (press reports)" },
    ],
    projects: [
      { label: "Islamabad Gardens E-11/3", value: "1989" },
      { label: "Islamabad Gardens E-11/1", value: "2001" },
      { label: "Multi Gardens B-17 (Phase 1)", value: "2004" },
      { label: "Tele Gardens F-17", value: "MPCHS project" },
      { label: "Silver Oaks", value: "MPCHS project" },
      { label: "Multi Residencia & Orchards", value: "MPCHS project" },
      { label: "Multi Gardens Phase 2", value: "Launched; NOC pending" },
    ],
    statusNote:
      "CDA issued MPCHS a show-cause notice on 20 Nov 2025 over converting park and public-building sites in Blocks A & B. Check the latest position with MPCHS and CDA.",
  },
  progress: {
    timeline: [
      { when: "1989", update: "MPCHS's first project, Islamabad Gardens E-11/3" },
      { when: "2004", update: "B-17 Multi Gardens inaugurated" },
      { when: "2006 to 2008", update: "CDA layout approval and NOC for Phase 1" },
      { when: "2022", update: "CDA approves revised layout of Blocks A & B" },
      { when: "Nov 2025", update: "CDA show-cause notice to MPCHS" },
      { when: "Nov 2026", update: "Listings describe developed blocks with underground electricity, Sui gas, water and carpeted roads" },
      { when: "Possession", update: "Older reports said possession was given in Blocks A, B, C and E, with Block D slower; confirm the current status of each block" },
    ],
  },
  facilities: [
    { title: "Lake", text: "Lake in Phase 2." },
    { title: "Water", text: "24/7 water and a water filtration plant." },
    { title: "Health", text: "Medical centre." },
    { title: "Safety", text: "Police station; secure environment." },
    { title: "Fuel", text: "Fuel filling station." },
    { title: "Recreation", text: "Recreational centres, playgrounds, parks, jogging tracks, sports clubs." },
    { title: "Shopping", text: "Hotels, commercial centre, shopping malls and food street." },
    { title: "Education", text: "Schools, colleges and universities." },
    { title: "Utilities", text: "Underground electricity and Sui gas." },
    { title: "Community", text: "Mosque and community centre." },
  ],
  costs: {
    rows: [
      { label: "Phase 2 plan", value: "\"Cost of plot\" only; development charges to be confirmed" },
      { label: "Lump-sum option", value: "20% discount on Phase 2 plots" },
      { label: "Phase 1 transfer fee", value: "Confirm with MPCHS" },
      { label: "Government taxes", value: "Advance tax and stamp duty: confirm" },
      { label: "Building plan", value: "Submit to the society's building control after possession" },
    ],
    verifySteps: [
      "Get the block, plot number and seller's CNIC.",
      "Confirm ownership and dues at the MPCHS office.",
      "Check that physical possession has been handed over.",
      "For an open file, confirm when and where a plot will be allotted.",
      "Transfer at MPCHS with both parties present.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose phase & size", text: "Developed B-17 plot or Phase 2 on installments." },
      { title: "Visit & shortlist", text: "Free site visit with Season Marketing." },
      { title: "Verify with MPCHS", text: "Ownership, dues, possession and approval." },
      { title: "Pay & transfer", text: "Phase 1: full payment at transfer. Phase 2: down payment, then quarterly." },
    ],
    documents: [
      "CNIC copy (NICOP for overseas)",
      "Next of kin's CNIC copy",
      "Passport-size photographs",
      "Payment receipts / seller's original documents",
    ],
  },
  faqTitle: "B-17 Multi Gardens: Frequently Asked Questions",
  faq: [
    { q: "Is B-17 CDA approved?", a: "Yes for Phase 1: CDA issued its NOC in 2008 and approved a revised layout of Blocks A & B in 2022." },
    { q: "Who is the developer?", a: "Multi Professionals Cooperative Housing Society (MPCHS)." },
    { q: "Where is B-17?", a: "Zone II, Islamabad, between GT Road and the M-1 Motorway, at the foot of the Margalla Hills." },
    { q: "Which blocks are there?", a: "A, B, Ext. 1 Block B, C, C1, D, E, F and G, per the key plan." },
    { q: "What do Phase 1 plots cost?", a: "Dealer listings in November 2026 range from PKR 85 lakh (5 to 8 Marla, Block F) to PKR 4.5 crore (20 Marla, Block C)." },
    { q: "Where is Phase 2?", a: "On main Chakri Road, opposite Faisal Town Phase 2." },
    { q: "What is the Phase 2 plan?", a: "5 years: a down payment, then 20 quarterly installments. A 5 Marla plot is PKR 3,080,000 with PKR 580,000 down." },
    { q: "Is Phase 2 approved?", a: "Not yet; the site says the NOC will be approved soon." },
    { q: "Is there a lump-sum discount?", a: "Yes, 20% off for full payment on Phase 2 plots." },
  ],
  disclaimer:
    "Information only, based on details published on b17.com.pk (checked November 2026) and CDA records. Prices, approvals and terms can change: confirm with MPCHS and CDA before you pay.",
  seo: {
    title: "B-17 Multi Gardens Islamabad Payment Plan 2026 | Phase 2",
    description:
      "Phase 2 5 Marla from PKR 30.8 lakh on a 5-year plan. B-17 Multi Gardens Phase 1 resale plots with prices, CDA status, block map and FAQ. Book with Season Marketing.",
  },
});