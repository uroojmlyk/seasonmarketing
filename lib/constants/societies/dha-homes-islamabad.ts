// FILE PATH: lib/constants/societies/dha-homes-islamabad.ts   (REPLACE)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("dha-homes-islamabad", {
  summary:
    "Ready-built 5 Marla and 8 Marla houses by Defence Housing Authority Islamabad, in the centre of DHA Valley (DHA Phase 7) along the Lily and Oleander blocks. Gated community with DHA facilities.",
  plansPeriod: "Resale prices Nov 2026",
  updated: "November 2026",
  heroFacts: [
    { label: "Authority", value: "DHA Islamabad-Rawalpindi" },
    { label: "Project", value: "DHA Homes, DHA Valley (Phase 7)" },
    { label: "Blocks", value: "A (8 M), B (5 M), C & D future" },
    { label: "5 Marla home", value: "From PKR 65 lakh*" },
    { label: "8 Marla home", value: "From PKR 1.25 crore*" },
    { label: "Possession", value: "Occupied (2026)" },
    { label: "Installments", value: "All paid; resale full payment" },
  ],
  caution:
    "The source page is an older article (2019-era facts) and publishes no payment plan or map image. *Prices shown are resale asking prices from Zameen and Lamudi listings in November 2026, not a DHA price list. Verify every house through the DHA transfer office and check gas, road access and possession status before paying.",
  planIntro: {
    title: "Resale only, full payment",
    text: "All original DHA installments have been paid. Owners who cleared their dues now sell their houses on the open market, so you buy on resale with full payment and a DHA transfer. Built-home price is close to the cost of construction alone, with plot price extra.",
  },
  blocks: [
    {
      id: "block-a",
      name: "Block A - 8 Marla Double Storey",
      kicker: "3 bedrooms · family home",
      group: "Built homes",
      sizes: "8 Marla",
      payment: "Resale · full payment",
      startsFrom: "12,500,000",
      intro:
        "Double-storey independent houses for medium-size families of 4 to 6 members. Single unit with 3 bedrooms and attached bathrooms. About 2,226 sq ft covered.",
      tables: [
        {
          title: "Home details",
          columns: ["Item", "Detail"],
          rows: [
            ["Plot size", "8 Marla"],
            ["Storeys", "Double storey"],
            ["Covered area", "About 2,226 sq ft"],
            ["Bedrooms", "3, with attached bathrooms"],
            ["Living", "Drawing room, dining, lounge"],
            ["Other", "Kitchen, store, terrace, servant room, car porch"],
            ["Best for", "Families of 4 to 6 members"],
          ],
        },
        {
          title: "Price guide - 8 Marla home",
          columns: ["Price point", "Amount (PKR)", "Source & date"],
          rows: [
            ["Original price (approx.)", "11,000,000 (1.10 crore)", "Sky Marketing page"],
            ["Resale asking prices", "12,500,000 - 21,000,000", "Zameen / Lamudi listings, Nov 2026"],
            ["Typical Oleander A Block listing", "14,300,000 - 15,000,000", "Zameen listings, Nov 2026"],
          ],
          note: "Plot price is included in a built home. Prices vary by block, corner, boulevard and condition. Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "block-b",
      name: "Block B - 5 Marla Single Storey",
      kicker: "2 bedrooms · small family",
      group: "Built homes",
      sizes: "5 Marla",
      payment: "Resale · full payment",
      startsFrom: "6,500,000",
      intro:
        "Single-storey independent houses, ideal for small families. About 1,024 sq ft covered; 2 bedrooms, kitchen, TV lounge, car porch.",
      tables: [
        {
          title: "Home details",
          columns: ["Item", "Detail"],
          rows: [
            ["Plot size", "5 Marla"],
            ["Storeys", "Single storey"],
            ["Covered area", "About 1,024 sq ft"],
            ["Bedrooms", "2"],
            ["Other", "Kitchen, TV lounge, car porch"],
            ["Best for", "Small families"],
          ],
        },
        {
          title: "Price guide - 5 Marla home",
          columns: ["Price point", "Amount (PKR)", "Source & date"],
          rows: [
            ["Original price (approx.)", "6,000,000 (60 lakh)", "Sky Marketing page"],
            ["Resale asking prices", "6,500,000 - 9,500,000", "Zameen / Lamudi listings, Nov 2026"],
          ],
          note: "Prices vary by block, corner, boulevard and condition. Confirm current prices before payment.",
        },
      ],
    },
    {
      id: "blocks-c-d",
      name: "Blocks C & D - Future Extension",
      kicker: "Planned",
      group: "Future",
      sizes: "Tentative",
      payment: "Ask",
      startsFrom: "Ask",
      intro: "The tentative map leaves space marked as future extensions, planned as C and D houses.",
      askNote: "No sizes, prices or payment plan published for Blocks C & D.",
    },
  ],
  legal: {
    rows: [
      { label: "Authority", value: "Defence Housing Authority Islamabad-Rawalpindi" },
      { label: "Legal basis", value: "DHA is a statutory authority under its own Act; it approves its own schemes" },
      { label: "RDA / CDA NOC", value: "Not needed for a DHA project" },
      { label: "Project", value: "DHA Homes, within DHA Valley (DHA Phase 7)" },
      { label: "Transfer", value: "Through DHA's transfer office" },
    ],
    statement:
      "DHA Homes is a DHA Islamabad venture, so the title and transfer are handled by DHA itself. Buyers should still confirm the house number, owner and dues with DHA before paying.",
    warning: "Ask DHA for a dues-clear certificate and confirm the possession status of the exact house.",
  },
  location: {
    intro:
      "In the centre of DHA Valley Islamabad, along the Lily and Oleander blocks. Main access will be the DHA Expressway (more than half built, due in about 1.5 years; later reports said work had stopped over the Dadhocha Dam). For now, reach it via Kallar Syedan Road, then the temporary access from Shah Bagh and Oleander Block.",
    driveTimes: [
      { time: "Now", label: "Via Kallar Syedan Road" },
      { time: "Temporary", label: "Access from Shah Bagh & Oleander Block" },
      { time: "Planned", label: "DHA Expressway (main access)" },
      { time: "15 min", label: "Grand Trunk (GT) Road" },
      { time: "Few min", label: "Giga Mall Islamabad" },
    ],
    nearby: [
      "Other DHA phases",
      "Rawat",
      "Zaraj Housing Society",
      "River Gardens Housing Scheme",
      "Bahria Town Islamabad",
      "Bahria Town Rawalpindi",
    ],
    mapQuery: "DHA Homes DHA Valley Islamabad Lily Oleander",
  },
  masterPlan: {
    title: "DHA Homes Map & DHA Phases",
    description:
      "A tentative map is available online and could be revised before possession; the final map was to follow balloting. It shows Block A (8 Marla double storey) and Block B (5 Marla single storey), with space marked for future Blocks C and D.",
    glance: [
      { label: "Block A", value: "8 Marla double storey" },
      { label: "Block B", value: "5 Marla single storey" },
      { label: "Blocks C & D", value: "Future extension" },
      { label: "Part of", value: "DHA Valley (Phase 7)" },
    ],
    blockMaps: ["Overall DHA Homes", "Block A", "Block B", "Blocks C & D"],
  },
  developer: {
    title: "Owner & Developer: DHA Islamabad-Rawalpindi",
    summary:
      "DHA Islamabad-Rawalpindi, an authority of the Pakistan Armed Forces, owns DHA Homes. DHA builds residential, commercial and mixed-use communities with modern civic facilities, and its societies serve armed-forces officers, their families and civilians. The source names Habib Rafiq (Pvt.) Limited (HRL) as developer; other public records describe DHA Valley as a joint venture of DHA, Bahria Town and Habib Rafiq, with construction of DHA Homes awarded to the Turkish company AREA.",
    facts: [
      { label: "Owner", value: "DHA Islamabad-Rawalpindi (Pakistan Armed Forces)" },
      { label: "Developer (per source)", value: "Habib Rafiq (Pvt.) Ltd - HRL" },
      { label: "DHA Valley partners", value: "DHA, Bahria Town, HRL" },
      { label: "Home construction", value: "AREA (Turkey), per public records" },
    ],
    projects: [
      { label: "DHA Phases 1-6", value: "Islamabad" },
      { label: "DHA Valley (Phase 7)", value: "Islamabad, includes DHA Homes" },
      { label: "DHA Rawalpindi", value: "Rawalpindi" },
      { label: "DHA Lahore", value: "Lahore" },
      { label: "DHA Peshawar", value: "Peshawar" },
    ],
  },
  progress: {
    timeline: [
      { when: "23 Dec 2018", update: "DHA Valley ballot held to hand over developed plots" },
      { when: "Following year", update: "Another ballot projected for about 15,000 developed plots; about 13,000 plots developed each year" },
      { when: "Works", update: "DHA Valley grid station finished; sewerage, water and roads being built in phases; work begun on a bridge linking DHA Valley with DHA Phase 5 and Islamabad Expressway via DHA Expressway" },
      { when: "Past estimate", update: "The source compared these houses with Bahria Town Safari Valley and expected values to rise 70 to 100% once the Expressway is finished. That is a past estimate, not a guarantee" },
      { when: "Source page", update: "About 1,200 houses ready; possession 'very soon'" },
      { when: "Later reports", update: "Possession delayed, then planned in phases; gas and smooth road access still pending" },
      { when: "Q3 2026", update: "DHA Valley now Phase 7; DHA Homes are occupied, per an industry review of DHA announcements" },
    ],
  },
  facilities: [
    { title: "Hospital", text: "Fully equipped hospital." },
    { title: "School", text: "International-standard school." },
    { title: "Lake & golf", text: "Beautiful lake and golf course." },
    { title: "Maintenance", text: "24-hour maintenance facility." },
    { title: "Roads", text: "Wide road network and green belts." },
    { title: "Security", text: "Gated community, round-the-clock security." },
    { title: "Shopping", text: "Commercial area and mall." },
    { title: "Theme park", text: "Themed park for families." },
    { title: "Finishes", text: "Imported fixtures and fittings, excellent finishes." },
    { title: "Bedrooms", text: "Spacious bedrooms with attached baths." },
  ],
  costs: {
    rows: [
      { label: "Possession", value: "Homes occupied (2026); confirm the exact house" },
      { label: "Installments", value: "All paid; resale is full payment" },
      { label: "DHA transfer fee", value: "Confirm current DHA schedule" },
      { label: "Government taxes", value: "Advance tax / stamp duty - confirm" },
      { label: "Maintenance charges", value: "Confirm with DHA" },
    ],
    verifySteps: [
      "Get the house number, block and owner's CNIC.",
      "Confirm ownership and dues with the DHA transfer office.",
      "Check that possession has been given for that house.",
      "Complete the transfer at DHA in both parties' presence.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose size & block", text: "5 Marla (Block B) or 8 Marla (Block A), Lily or Oleander." },
      { title: "Visit the house", text: "See the house and its condition with Season Marketing." },
      { title: "Verify with DHA", text: "Ownership, dues and possession." },
      { title: "Pay & transfer", text: "Token, then full payment at DHA transfer." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "DHA Homes Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Who owns DHA Homes?", a: "Defence Housing Authority Islamabad-Rawalpindi, an authority of the Pakistan Armed Forces." },
    { q: "Where is it?", a: "In the centre of DHA Valley Islamabad, along the Lily and Oleander blocks." },
    { q: "What sizes are there?", a: "5 Marla single-storey (2 bedrooms) and 8 Marla double-storey (3 bedrooms)." },
    { q: "Is there an installment plan?", a: "No. Original installments are complete; homes sell on resale for full payment." },
    { q: "What do they cost?", a: "Asking prices in November 2026 listings: about PKR 65-95 lakh for 5 Marla and PKR 1.25-2.1 crore for 8 Marla." },
    { q: "Is possession given?", a: "2026 reports say the homes are occupied. Confirm for the exact house." },
  ],
  disclaimer:
    "Information only, based on details published for DHA Homes Islamabad (checked November 2026) and resale listings. Prices and terms can change - confirm with DHA Islamabad before you pay.",
  seo: {
    title: "DHA Homes Islamabad Resale 2026 | 5 & 8 Marla",
    description:
      "5 Marla from PKR 65 lakh and 8 Marla from PKR 1.25 crore. DHA Homes Islamabad (DHA Valley Phase 7), resale prices, blocks and transfer process. Book with Season Marketing.",
  },
});