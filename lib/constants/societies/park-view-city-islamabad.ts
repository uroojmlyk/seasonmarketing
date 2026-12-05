// FILE PATH: lib/constants/societies/park-view-city-islamabad.ts   (NEW)
import { defineSociety } from "./define";

export default defineSociety("park-view-city-islamabad", {
  summary: "A CDA-approved housing project by Vision Group in Zone IV, Islamabad (formerly Malot), known for its dancing fountains. A safe, family-friendly community where modern urban living meets nature.",
  plansPeriod: "Prices updated: November 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC status", value: "CDA approved" },
    { label: "Location", value: "Malot Road, Zone IV, Islamabad" },
    { label: "Developer", value: "Vision Group" },
    { label: "Owner", value: "Abdul Aleem Khan" },
    { label: "Total area", value: "Est. 15,000 Kanals" },
    { label: "Plot sizes", value: "3.5 Marla - 2 Kanal" },
    { label: "Book with", value: "PKR 700,000" },
    { label: "Also", value: "Apartments, homes, commercial" },
    { label: "City", value: "Islamabad" },
  ],
  caution: "",
  planIntro: {
    title: "",
    text: "",
    tables: [
      {
        title: "",
        columns: [
          "+10% category premium",
          "Corner, park-facing and main-boulevard plots cost 10% more than standard plots.",
          "5% lump-sum discount",
          "Pay the full price upfront and get 5% off the total price.",
        ],
        rows: [],
      },
    ],
  },
  blocks: [
    {
      id: "block-a-b",
      name: "Block A & B",
      kicker: "Budget-friendly",
      group: "Residential",
      sizes: "5 M, 10 M, 1 K",
      payment: "Cash / 4 quarters",
      startsFrom: "13,000,000 (5 M cash)",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["5 Marla", "26 × 50 ft", "Residential"],
            ["10 Marla", "35 × 70 ft", "Residential"],
            ["1 Kanal", "50 × 90 ft", "Residential"],
          ],
        },
        {
          title: "Full payment option",
          columns: ["Plot size", "Total price (PKR)", "Full payment"],
          rows: [
            ["5 Marla", "13,000,000", "100% advance (avail discount)"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 4 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment (25%)",
            "Balance payment",
            "4 quarterly installments",
          ],
          rows: [
            ["10 Marla", "25,000,000", "6,250,000", "18,750,000", "4,687,500"],
            ["1 Kanal", "60,000,000", "15,000,000", "45,000,000", "11,250,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "Budget-friendly residential plots that do not compromise on location or lifestyle. Terrace Apartments are also being built within Blocks A and B.",
      ],
    },
    {
      id: "terrace-block-c",
      name: "Terrace Block C",
      kicker: "Terrace living",
      group: "Residential",
      sizes: "10 M, 1 K",
      payment: "4 quarters",
      startsFrom: "25,000,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["10 Marla", "35 × 70 ft", "Residential"],
            ["1 Kanal", "50 × 90 ft", "Residential"],
          ],
          note: "The source text lists 10 Marla; its payment plan also includes 1 Kanal.",
        },
        {
          title: "Installment plan - 25% down payment + 4 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment (25%)",
            "Balance payment",
            "4 quarterly installments",
          ],
          rows: [
            ["10 Marla", "25,000,000", "6,250,000", "18,750,000", "4,687,500"],
            ["1 Kanal", "50,000,000", "12,500,000", "37,500,000", "9,375,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "Affordable 10 Marla residential plots for families, plus the luxury Terrace Apartments with all utilities and upscale amenities.",
      ],
    },
    {
      id: "block-d",
      name: "Block D",
      kicker: "2 Kanal only",
      group: "Residential",
      sizes: "2 K",
      payment: "4 quarters",
      startsFrom: "100,000,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["2 Kanal", "75 × 120 ft", "Residential"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 4 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment (25%)",
            "Balance payment",
            "4 quarterly installments",
          ],
          rows: [
            ["2 Kanal", "100,000,000", "25,000,000", "75,000,000", "18,750,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: ["Large 2 Kanal residential plots."],
    },
    {
      id: "block-e",
      name: "Block E",
      kicker: "1 Kanal only",
      group: "Residential",
      sizes: "1 K",
      payment: "4 quarters",
      startsFrom: "60,000,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["1 Kanal", "50 × 90 ft", "Residential"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 4 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment (25%)",
            "Balance payment",
            "4 quarterly installments",
          ],
          rows: [
            ["1 Kanal", "60,000,000", "15,000,000", "45,000,000", "11,250,000"],
            ["1 Kanal Terrace", "70,000,000", "17,500,000", "52,500,000", "13,125,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: ["1 Kanal residential plots, including terrace plots."],
    },
    {
      id: "block-f",
      name: "Block F",
      kicker: "All sizes · 6 quarters",
      group: "Residential",
      sizes: "5 M, 10 M, 1 K, 2 K",
      payment: "Cash / 6 quarters",
      startsFrom: "13,000,000 (5 M cash)",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["5 Marla", "26 × 50 ft", "Residential"],
            ["10 Marla", "35 × 70 ft", "Residential"],
            ["1 Kanal", "50 × 90 ft", "Residential"],
            ["2 Kanal", "75 × 120 ft", "Residential"],
          ],
        },
        {
          title: "Full payment option",
          columns: ["Plot size", "Total price (PKR)", "Full payment"],
          rows: [
            ["5 Marla", "13,000,000", "100% advance (avail discount)"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 6 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment",
            "Balance payment",
            "6 quarterly installments",
          ],
          rows: [
            ["10 Marla", "25,000,000", "6,250,000", "18,750,000", "3,125,000"],
            ["1 Kanal Boulevard", "60,000,000", "15,000,000", "45,000,000", "7,500,000"],
            ["1 Kanal Terrace", "70,000,000", "17,500,000", "52,500,000", "8,750,000"],
            ["2 Kanal Terrace", "120,000,000", "30,000,000", "90,000,000", "15,000,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "Residential plots in 5 and 10 Marla, and 1 and 2 Kanal, including boulevard and terrace categories.",
      ],
    },
    {
      id: "block-h",
      name: "Block H",
      kicker: "5 Marla - 1 Kanal",
      group: "Residential",
      sizes: "5 M, 10 M, 1 K",
      payment: "Cash / 4 quarters",
      startsFrom: "13,000,000 (5 M cash)",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["5 Marla", "26 × 50 ft", "Residential"],
            ["10 Marla", "35 × 70 ft", "Residential"],
            ["1 Kanal", "50 × 90 ft", "Residential"],
          ],
        },
        {
          title: "Full payment option",
          columns: ["Plot size", "Total price (PKR)", "Full payment"],
          rows: [
            ["5 Marla", "13,000,000", "100% advance (avail discount)"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 4 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment",
            "Balance payment",
            "4 quarterly installments",
          ],
          rows: [
            ["10 Marla", "25,000,000", "6,250,000", "18,750,000", "4,687,500"],
            ["1 Kanal", "60,000,000", "15,000,000", "45,000,000", "11,250,000"],
          ],
          note: "The source shows the 1 Kanal down payment as 15,025,000; 25% of 60,000,000 is 15,000,000, which matches its balance of 45,000,000. Confirm with the developer.",
        },
      ],
      notes: [
        "Residential plots in 5 Marla, 10 Marla and 1 Kanal.",
        "Prices updated: November 2026. Confirm before payment.",
      ],
    },
    {
      id: "block-j-privilege",
      name: "Block J (Privilege)",
      kicker: "Newest block",
      group: "Residential",
      sizes: "5 M, 8 M, 10 M",
      payment: "Cash / 6 quarters",
      startsFrom: "13,000,000 (5 M cash)",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["5 Marla", "26 × 50 ft", "Residential"],
            ["8 Marla", "30 × 60 ft", "Residential"],
            ["10 Marla", "35 × 70 ft", "Residential"],
          ],
          note: "Sizes as shown in the Block J payment plan.",
        },
        {
          title: "Full payment option",
          columns: ["Plot size", "Total price (PKR)", "Full payment"],
          rows: [
            ["5 Marla", "13,000,000", "100% advance (avail discount)"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 6 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment",
            "Balance payment",
            "6 quarterly installments",
          ],
          rows: [
            ["8 Marla", "17,000,000", "4,250,000", "12,750,000", "2,125,000"],
            ["10 Marla", "22,500,000", "5,625,000", "16,875,000", "2,812,500"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "Block J is the most recent addition to the master plan, offered on a Privilege payment plan.",
      ],
    },
    {
      id: "block-k",
      name: "Block K",
      kicker: "Lowest price · 3.5 Marla",
      group: "Residential",
      sizes: "3.5 M",
      payment: "6 quarters",
      startsFrom: "3,500,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["3.5 Marla", "-", "Residential"],
          ],
        },
        {
          title: "Installment plan",
          columns: [
            "Plot size",
            "Total price (PKR)",
            "Down payment",
            "Balance payment",
            "6 quarterly installments",
          ],
          rows: [
            ["3.5 Marla", "3,500,000", "700,000", "2,800,000", "280,000"],
          ],
          note: "As published. 6 × 280,000 = 1,680,000, which does not cover the 2,800,000 balance, so the number or amount of installments may be different. Confirm with the developer.",
        },
      ],
      notes: [
        "Block K offers 3.5 Marla residential plots, introduced to meet rising housing demand.",
        "Prices updated: November 2026. Confirm before payment.",
      ],
    },
    {
      id: "hills-estate-block",
      name: "Hills Estate Block",
      kicker: "New launch · 8 quarters",
      group: "Residential",
      sizes: "5 M, 10 M",
      payment: "8 quarters",
      startsFrom: "8,500,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["5 Marla", "26 × 50 ft", "Residential"],
            ["10 Marla", "35 × 70 ft", "Residential"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 8 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Booking (25%)",
            "Balance payment",
            "8 quarterly installments",
          ],
          rows: [
            ["5 Marla", "8,500,000", "2,125,000", "6,375,000", "796,875"],
            ["10 Marla", "16,000,000", "4,000,000", "12,000,000", "1,500,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "The Hills Estate Block is a new addition to the master plan, with 5 and 10 Marla residential plots.",
      ],
    },
    {
      id: "boulevard-plots",
      name: "Boulevard Plots",
      kicker: "Main boulevard",
      group: "Residential",
      sizes: "1 K",
      payment: "4 quarters",
      startsFrom: "50,000,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["1 Kanal", "50 × 90 ft", "Residential"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 4 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment",
            "Balance payment",
            "4 quarterly installments",
          ],
          rows: [
            ["1 Kanal", "50,000,000", "12,500,000", "37,500,000", "9,375,000"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: ["1 Kanal plots on the main boulevard."],
    },
    {
      id: "downtown-commercial",
      name: "Downtown Commercial",
      kicker: "Commercial · 6 quarters",
      group: "Commercial",
      sizes: "6 M, 8 M (commercial)",
      payment: "6 quarters",
      startsFrom: "100,000,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot sizes",
          columns: ["Plot size", "Dimensions (standard)", "Type"],
          rows: [
            ["6 Marla (commercial)", "35 × 40 ft", "Commercial"],
            ["8 Marla (commercial)", "40 × 45 ft", "Commercial"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 6 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Down payment",
            "Balance payment",
            "6 quarterly installments",
          ],
          rows: [
            ["6 Marla (B-Com)", "100,000,000", "25,000,000", "75,000,000", "12,500,000"],
            ["6 Marla (C-Com)", "100,000,000", "25,000,000", "75,000,000", "12,500,000"],
            ["8 Marla (A-Com, lake facing)", "250,000,000", "62,500,000", "187,500,000", "31,250,000"],
            ["8 Marla (D-Com)", "187,500,000", "46,875,000", "140,625,000", "23,437,500"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "A vibrant hub of shopping centres and commercial properties, ideal for business and investment.",
      ],
    },
    {
      id: "the-walk-commercial",
      name: "The Walk (Commercial)",
      kicker: "Commercial · 1 Kanal",
      group: "Commercial",
      sizes: "1 K (commercial)",
      payment: "8 quarters",
      startsFrom: "350,000,000",
      intro: "View master plan",
      tables: [
        {
          title: "Plot size",
          columns: ["Plot size", "Type"],
          rows: [
            ["1 Kanal", "Commercial"],
          ],
        },
        {
          title: "Installment plan - 25% down payment + 8 quarterly installments",
          columns: [
            "Plot size / category",
            "Total price (PKR)",
            "Booking (25%)",
            "Balance payment",
            "8 quarterly installments",
          ],
          rows: [
            ["1 Kanal", "350,000,000", "87,500,000", "262,500,000", "32,812,500"],
          ],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: ["The Walk is part of the Downtown commercial hub, with 1 Kanal commercial plots."],
    },
    {
      id: "park-view-terrace-apartments",
      name: "Park View Terrace Apartments",
      kicker: "Apartments",
      group: "Apartments / homes",
      sizes: "Studio - 3 bed",
      payment: "-",
      startsFrom: "On request",
      intro: "View master plan",
      tables: [
        {
          title: "Three-bedroom",
          columns: [
            "[Apartment prices and payment plan - the source's Terrace apartment payment images do not load; add the latest plan",
            "from the developer]",
          ],
          rows: [],
          note: "Prices updated: November 2026. Confirm before payment.",
        },
      ],
      notes: [
        "Apartments at reasonable rates, being built within Blocks A and B.",
        "Apartment types",
        "Type",
        "Studio / One-bedroom",
        "Two-bedroom",
      ],
    },
    {
      id: "park-view-homes",
      name: "Park View Homes",
      kicker: "Ready homes",
      group: "Apartments / homes",
      sizes: "5 M homes",
      payment: "-",
      startsFrom: "On request",
      intro: "View master plan",
      tables: [
        {
          title: "Sizes",
          columns: ["Size", "Type"],
          rows: [
            ["5 Marla", "Ready home"],
          ],
          note: "[Park View Homes price - not published; add when available]",
        },
      ],
      notes: [
        "Ready-to-move-in homes at affordable prices.",
        "Prices updated: November 2026. Confirm before payment.",
      ],
    },
    {
      id: "overseas-block",
      name: "Overseas Block",
      kicker: "For overseas Pakistanis",
      group: "Apartments / homes",
      sizes: "Not published",
      payment: "-",
      startsFrom: "On request",
      intro: "View master plan",
      tables: [
        {
          title: "The source lists these sizes as available on a convenient 2-year payment plan.",
          columns: ["Plot size", "Dimensions", "Type"],
          rows: [
            ["5 Marla", "26 × 50 ft", "Residential"],
            ["8 Marla", "30 × 60 ft", "Residential"],
            ["10 Marla", "35 × 70 ft", "Residential"],
            ["1 Kanal", "50 × 90 ft", "Residential"],
            ["2 Kanal", "75 × 120 ft", "Residential"],
            ["6 Marla", "35 × 40 ft", "Commercial"],
            ["8 Marla", "40 × 45 ft", "Commercial"],
          ],
          note: "Dimensions as published (the source writes them with inch marks; they are feet).",
        },
        {
          title: "Phase II payment schedule (published 25 February 2024)",
          columns: [
            "Plot size",
            "Total price (PKR)",
            "25% down payment",
            "Balance payment",
            "8 monthly installments",
          ],
          rows: [
            ["5 Marla", "5,500,000", "1,375,000", "4,125,000", "515,625"],
            ["10 Marla", "9,000,000", "2,250,000", "6,750,000", "843,750"],
            ["1 Kanal", "27,500,000", "6,875,000", "20,625,000", "2,578,125"],
          ],
          note: "Older schedule from 2024, kept for reference; current prices are in the block tables above.",
        },
      ],
      notes: [
        "Listed in the master plan as a dedicated block for overseas Pakistanis.",
        "[Overseas Block sizes and payment plan - not published on the source page]",
        "Prices updated: November 2026. Confirm before payment.",
        "Standard plot sizes (2-year plan plots)",
      ],
    },
  ],
  legal: {
    rows: [
      { label: "Approving authority", value: "Capital Development Authority (CDA)" },
      { label: "NOC status", value: "Approved" },
      { label: "NOC / letter number", value: "[Add from CDA record]" },
      { label: "Zone", value: "Zone IV, Islamabad (Malot Road)" },
      { label: "Area", value: "Est. 15,000 Kanals" },
      { label: "Developer", value: "Vision Group" },
    ],
    statement: "Park View City Islamabad is a CDA-approved housing project, which gives buyers legal security and confidence.",
    warning: "Approval of the society does not cover every new block automatically. Ask for the approved layout covering your block, and verify with the CDA before paying.",
  },
  location: {
    intro: "On Malot Road in Zone IV of Islamabad, with scenic surroundings and easy access to the city.",
    driveTimes: [
      { time: "Drive times", label: "3 min" },
      { time: "17 min", label: "Murree Road" },
      { time: "Simly Road", label: "19 min" },
      { time: "21 min", label: "Islamabad Expressway" },
      { time: "Kiani Road", label: "24 min" },
      { time: "25 min", label: "Srinagar Highway" },
      { time: "Serena Hotel", label: "45 min" },
      { time: "49 min", label: "Islamabad International Airport" },
      { time: "Kahuta Road", label: "51 min" },
      { time: "53 min", label: "Rawat-Chakbeli Road" },
    ],
    nearby: [],
  },
  masterPlan: {
    title: "Park View City Master Plan",
    description: "",
    glance: [],
    blockMaps: [],
    tables: [
      {
        title: "",
        columns: [
          "Designed by experienced planners, designers and engineers. The society is divided into alphabetical blocks, each with residential and commercial plots and its own amenities. Block J is the newest launch.",
          "Blocks in the master plan",
        ],
        rows: [],
      },
      {
        title: "",
        columns: ["Block A", "Block B", "Block C", "Block D", "Block E", "Block F"],
        rows: [
          ["Block H", "Block J", "Block K", "Hills Estate", "-", "-"],
          ["Islamabad] Downtown Commercial", "-", "The Walk Commercial", "-", "Overseas Block", "-"],
          ["Park View Homes", "-", "Park View Terrace Apartments", "-", "-", "-"],
        ],
      },
      {
        title: "",
        columns: ["Block plans Block A & B", "Terrace Block C", "Block D"],
        rows: [
          ["Block E", "Block F", "Block H"],
          ["Block J (Privilege)", "Block K", "Hills Estate Block"],
          ["Boulevard Plots", "Downtown Commercial", "The Walk (Commercial)"],
        ],
      },
      {
        title: "",
        columns: ["image]", "image]"],
        rows: [],
        note: "Overseas Block",
      },
    ],
  },
  developer: {
    title: "Owner, Developer & Past Projects",
    summary: "Society owner - Abdul Aleem Khan",
    facts: [
      { label: "Owner", value: "Abdul Aleem Khan" },
      { label: "Developer", value: "Vision Group (established 2012)" },
      { label: "Focus", value: "Luxury, innovation and modern design in real estate" },
      { label: "Planning", value: "Modern architecture, town planning and new technology" },
    ],
    projects: [],
    notes: [
      "Park View City is a project of Vision Group under the supervision of Abdul Aleem Khan, a well-known businessman and political figure. Under his leadership Vision Group has become a dependable brand in Pakistan's development industry. He is currently Federal Minister for Communications and President of the Istehkam-e-Pakistan Party (IPP), and owns Samaa TV and Vision Group.",
      "Past projects & ventures of the owner and Vision Group",
      "Park View City Lahore",
      "Park View Corporate Tower, Upper Mall Lahore",
      "Park View Icon, I.I. Chundrigar Road Karachi",
      "Park View Signature Apartments, Gulberg Lahore",
      "Cinestar Cinema IMAX Theater, Lahore / Multan",
      "Samaa TV",
      "D. H Pharmaceutical",
      "The National School, Lahore",
      "Abdul Aleem Khan Foundation",
      "Owner's current public roles from news reports (2026). Political roles are listed for information only.",
    ],
  },
  progress: {
    timeline: [],
  },
  facilities: [
    {
      title: "Every block is designed with its own charm and purpose, backed by world-class amenities.",
      text: "24/7 electricity, gas and water",
    },
    { title: "24/7 surveillance", text: "Load-shedding-free zone" },
    { title: "Club & community center", text: "Zoo and parks" },
    { title: "Hospitals", text: "Apartments" },
    { title: "IMAX cinemas", text: "Schools" },
    { title: "Modern infrastructure & housing plan", text: "Mosque" },
    { title: "Underground electricity supply", text: "[Site visit video]" },
  ],
  costs: {
    rows: [
      { label: "Category premium", value: "+10% for corner, park-facing and main-boulevard plots" },
      { label: "Lump-sum discount", value: "5% off the total price" },
      { label: "Development charges", value: "[Confirm with developer]" },
      { label: "Transfer fee", value: "[Confirm with developer]" },
      { label: "Possession charges", value: "[Confirm with developer]" },
      { label: "Possession date (by block)", value: "[Confirm with developer]" },
    ],
    verifySteps: [],
    title: "All Charges & Dates",
  },
  booking: {
    steps: [],
    documents: [
      "Payment",
      "Submit",
      "Fill out the booking application form carefully.",
      "Attach CNIC copies of the applicant and next of kin.",
      "Pay by cheque or pay order in favour of \"Park View City\" (confirm the latest process with management). Cash accepted after confirmation.",
      "Submit all documents and the payment receipt.",
      "Required documents",
      "Booking from abroad",
      "Applicant's passport-size photographs",
      "Applicant's and next of kin's CNIC or passport copy",
      "NICOP copy for overseas clients",
      "NICOP accepted; an Overseas Block is in the master plan",
      "Video-call site visit with Season Marketing",
      "Copy of payment receipt",
      "Payment from abroad and power of attorney: [process to confirm]",
      "Call hours for GCC / UK / US: [add]",
    ],
    title: "Booking Procedure",
  },
  faqTitle: "Park View City: Frequently Asked Questions",
  faq: [
    { q: "Is Park View City Islamabad approved by CDA?", a: "Yes. It is a CDA-approved housing project." },
    {
      q: "Where is Park View City Islamabad?",
      a: "On Malot Road in Zone IV of Islamabad, about 3 minutes from Simly Road.",
    },
    {
      q: "What types of plots are available?",
      a: "Residential and commercial plots from 3.5 Marla to 2 Kanal, plus apartments and ready homes.",
    },
    { q: "Who is the developer?", a: "Vision Group, under the leadership of Abdul Aleem Khan." },
    {
      q: "What is the lowest price?",
      a: "3.5 Marla in Block K for PKR 3,500,000, with a PKR 700,000 down payment.",
    },
    {
      q: "Is there a discount or extra charge?",
      a: "5% off for lump-sum payment; corner, park-facing and boulevard plots cost 10% extra.",
    },
    {
      q: "Which block is newest?",
      a: "Block J (Privilege plan) and the Hills Estate Block are the latest additions.",
    },
    {
      q: "Is it a good investment?",
      a: "The source cites CDA approval, amenities, flexible plans and location. Returns are not guaranteed.",
    },
  ],
  disclaimer: "Information only, based on details published for Park View City Islamabad (prices as of November 2026; Phase II schedule from February 2024). Prices, premiums and terms can change, confirm with Vision Group and the CDA before you pay.",
  seo: {
    title: "Park View City Payment Plan 2026 | NOC, Map",
    description: "Plots from from PKR 3,500,000. Park View City payment plan, CDA approved, location map and master plan. Book with Season Marketing.",
  },
});