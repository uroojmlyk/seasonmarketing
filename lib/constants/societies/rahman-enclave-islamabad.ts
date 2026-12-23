// FILE PATH: lib/constants/societies/rahman-enclave-islamabad.ts   (REPLACE)
// Data: "Rahman Enclave Islamabad" PDF (CDA layout plan Rev. 02, checked Nov 2026).
import { defineSociety } from "./define";

const NO_PLAN =
  "No payment plan is published by the developer. Plots and houses are bought on resale; ask Season Marketing for current owner prices.";

export default defineSociety("rahman-enclave-islamabad", {
  summary:
    "The flagship gated community of Bin Abdur Rahman (Pvt) Ltd on Lehtrar Road, Zone IV, Islamabad. Planned under CDA by-laws to international standards of urban development, in a serene setting between Islamabad and Rawalpindi.",
  plansPeriod: "CDA layout plan Rev. 02 (19 Apr 2022)",
  updated: "November 2026",
  heroFacts: [
    { label: "NOC", value: "CDA, 31 Dec 2019" },
    { label: "Layout plan", value: "Revised 6 May 2022" },
    { label: "Location", value: "Lehtrar Road, Zone IV" },
    { label: "Owner", value: "Bin Abdur Rahman (Pvt) Ltd" },
    { label: "CEO", value: "Mr Abid Rahman" },
    { label: "Total area", value: "705.68 Kanal" },
    { label: "Residential plots", value: "575" },
    { label: "Development", value: "About 50% (press report)" },
  ],
  caution:
    "The developer's Rahman Enclave page has only a short description, with no plot sizes, prices or payment plan. Plot sizes on this page come from the CDA-approved layout plan; prices are resale listings. CDA issued a show-cause notice on 16 Mar 2026 asking the developer to transfer 18 Kanal of park, public-building, graveyard and road land. Check its status before paying.",
  planIntro: {
    title: "How buying works",
    text: "The society has no sectors or blocks yet; plots are grouped by type. No installment plan is published, so plots and houses are bought on resale with full payment and transferred through the developer.",
  },
  blocks: [
    {
      id: "residential-plots",
      name: "Residential Plots",
      kicker: "5 Marla to 1 Kanal · 543 plots",
      group: "Residential",
      sizes: "5, 8, 10, 14 Marla, 1 Kanal",
      payment: "Resale, full payment",
      startsFrom: "22,000,000 (10 Marla plot)",
      intro: "Five standard sizes on the residential streets either side of the main boulevard.",
      tables: [
        {
          title: "Resale prices seen (Nov 2026 listings)",
          columns: ["Item", "Asking price (PKR)"],
          rows: [
            ["10 Marla plot", "22,000,000"],
            ["14 Marla plot", "24,200,000 to 24,500,000"],
            ["5 Marla triple-storey house (new)", "46,000,000"],
            ["10 Marla triple-storey house (new)", "70,000,000"],
          ],
          note: "Zameen listings; indicative only, not a developer price list.",
        },
        {
          title: "Residential plot sizes (excluding Rahman Villas)",
          columns: ["Plot size (ft)", "Area (sq ft)", "Common name", "Plots (earlier plan)", "Plots (extended plan)"],
          rows: [
            ["50 x 90", "4,500", "1 Kanal", "104", "106"],
            ["40 x 80", "3,200", "14 Marla", "87", "99"],
            ["35 x 70", "2,450", "10 Marla", "162", "163"],
            ["30 x 60", "1,800", "8 Marla", "60", "60"],
            ["25 x 50", "1,250", "5 Marla", "94", "115"],
          ],
          note: "All residential plots including Rahman Villas: 539 in the earlier plan, 575 in the extended plan (2022). Common names follow the usual Islamabad sizes.",
        },
      ],
      notes: [NO_PLAN],
    },
    {
      id: "rahman-villas",
      name: "Rahman Villas",
      kicker: "About 1.5 Kanal · 32 plots",
      group: "Residential",
      sizes: "92.5 x 75 ft",
      payment: "Resale, full payment",
      startsFrom: "Ask for price",
      intro: "The largest plots, in the central brown-marked block of the layout plan, next to the main boulevard and the mosque.",
      tables: [
        {
          title: "Plot size",
          columns: ["Plot size (ft)", "Area (sq ft)", "Approx. size", "Number of plots"],
          rows: [["92.5 x 75", "6,937", "About 1.5 Kanal", "32"]],
          note: "Plot count from the CDA-approved extended layout plan (same as the earlier plan).",
        },
      ],
      notes: [NO_PLAN],
    },
    {
      id: "commercial-plots",
      name: "Commercial Plots",
      kicker: "Main & Class-III commercial · 53 plots",
      group: "Commercial & apartments",
      sizes: "1,200 to 6,960 sq ft",
      payment: "Resale, full payment",
      startsFrom: "Ask for price",
      intro: "Commercial plots and parking, on 20.06 Kanal in the extended plan (28.45 Kanal including parking in the earlier plan).",
      tables: [
        {
          title: "Commercial plot sizes",
          columns: ["Category", "Plot size (ft)", "Area (sq ft)", "Earlier plan", "Extended plan"],
          rows: [
            ["Main commercial", "40 x 60", "2,400", "20", "20"],
            ["Main commercial", "30 x 50", "1,500", "3", "3"],
            ["Main commercial", "30 x 40", "1,200", "29", "29"],
            ["Class-III commercial", "30 x 40", "1,200", "5", "-"],
            ["Class-III commercial", "174 x 40", "6,960", "-", "1"],
          ],
          note: "Totals: 57 plots in the earlier plan, 53 plots in the extended plan.",
        },
      ],
      notes: [NO_PLAN],
    },
    {
      id: "apartment-sites",
      name: "Apartment Sites",
      kicker: "5 sites · 58.32 Kanal",
      group: "Commercial & apartments",
      sizes: "8 to 16 Kanal sites",
      payment: "Not published",
      startsFrom: "Not launched",
      intro: "Land reserved for apartment buildings, mostly between the main boulevard and the Korang River.",
      tables: [
        {
          title: "Apartment sites (extended plan)",
          columns: ["Site", "Area (Kanal)"],
          rows: [
            ["Site 1", "10.32"],
            ["Site 2", "16"],
            ["Site 3", "16"],
            ["Site 4", "8"],
            ["Site 5", "8"],
            ["Total", "58.32"],
          ],
          note: "The earlier plan had 3 sites: 10.32, 32 and 16 Kanal (same 58.32 total). No apartment project or price is published.",
        },
      ],
    },
  ],
  legal: {
    rows: [
      { label: "1st layout plan", value: "571.2 Kanal, approved 27 Jan 2017" },
      { label: "2nd layout plan", value: "690 Kanal, approved 23 Jul 2018" },
      { label: "NOC", value: "Issued 31 Dec 2019" },
      { label: "3rd (extended) layout plan", value: "705.68 Kanal, approved 6 May 2022 (extra 15.68 Kanal; NOC terms kept)" },
      { label: "Other approvals", value: "IESCO / WAPDA, SNGPL, EPA (press report)" },
      { label: "CDA show-cause notice", value: "16 Mar 2026: transfer about 18 Kanal to CDA" },
    ],
    statement:
      "The developer says the project is planned under CDA by-laws and has obtained its NOC from CDA. CDA lists it as an approved scheme in Zone IV with NOC issued.",
    warning:
      "CDA's March 2026 notice asks the developer to hand over the remaining land for parks (9.42 Kanal), public buildings (2 Kanal), graveyard (0.30 Kanal) and roads (6.36 Kanal), after earlier notices in 2025. CDA warns that non-compliance can lead to cancellation of the NOC and layout plan. Ask the developer for CDA's latest letter showing this notice has been settled.",
  },
  location: {
    intro:
      "On Khanna-Lehtrar Road near Burma Stop, Tarlai Kalan, in Zone IV of Islamabad. Access from Lehtrar Road and Ghauri Garden Main Road. The Korang River runs along the west side; the layout plan shows the road towards the Islamabad Highway to the north. Around the society: Tarlai Kalan (north-east), Ghauri Town Phase 4 (south), Islamabad Expressway (west), Khanna Pul (north-west), with Taramri Chowk nearby.",
    driveTimes: [
      { time: "12 min", label: "Zero Point" },
      { time: "16 min", label: "COMSATS University" },
      { time: "17 min", label: "Chaklala (old) airport" },
      { time: "34 min", label: "Saddar, Rawalpindi" },
      { time: "56 min", label: "Islamabad International Airport" },
      { time: "Near", label: "Islamabad Expressway, Khanna Pul" },
    ],
    nearby: ["Ghauri Garden", "Ghauri Town", "Burma Town", "Koral Town", "Gulberg Greens"],
    mapQuery: "Rahman Enclave Lehtrar Road Islamabad",
  },
  masterPlan: {
    title: "Rahman Enclave Master Plan",
    description:
      "A 100-ft main boulevard runs through the society, lined with trees, with Rahman Villas, the mosque and an educational plot along it. Residential streets sit to the east; apartment sites and green buffers follow the Korang River on the west. The society has no sectors or blocks yet.",
    glance: [
      { label: "Drawing", value: "Extended Layout Plan, HS-36/RE/LP-01, Rev. 02" },
      { label: "Scale / date", value: "1:1000, 19 April 2022" },
      { label: "Town planner", value: "Syed Rizwan Munir (P-000688)" },
      { label: "Design consultant", value: "The Urban Solutions (Pvt) Ltd" },
      { label: "Signed for CDA", value: "Director (Regional Planning)" },
    ],
    tables: [
      {
        title: "Land use, extended plan (2022)",
        columns: ["Land use", "Kanal", "%"],
        rows: [
          ["Residential: plots", "294.32", "-"],
          ["Residential: apartments", "58.32", "-"],
          ["Residential total", "352.64", "49.97"],
          ["Open space / parks", "113.22", "16.04"],
          ["Commercial", "20.06", "2.84"],
          ["Public buildings (mosque, school, waste point, STP, community club & marriage hall)", "29.60", "4.19"],
          ["Graveyard", "14.10", "2.00"],
          ["Roads", "176.06", "24.96"],
          ["Total", "705.68", "100"],
        ],
        note: "All figures add up to 705.68 Kanal.",
      },
      {
        title: "Land use, earlier plan (2018)",
        columns: ["Land use", "Kanal", "%"],
        rows: [
          ["Residential (plots 283.41, apartments 58.32, future reserve 2.92)", "344.65", "49.95"],
          ["River reserve & open space (river reserve 11.03, river reserve as open space 20.07, open space 83.73)", "103.80", "15.04"],
          ["Commercial + parking", "28.45", "4.12"],
          ["Public buildings", "29.60", "4.29"],
          ["Graveyard", "13.79", "2.00"],
          ["Roads", "169.72", "24.60"],
          ["Total", "690.00", "100"],
        ],
      },
    ],
    blockMaps: ["Rahman Villas", "Residential streets", "Commercial area", "Apartment sites"],
  },
  developer: {
    title: "Owner & Developer: Bin Abdur Rahman (Pvt) Ltd",
    summary:
      "The Bin Abdur Rahman family are natives of the area, with roots before partition; their land holding here predates Islamabad itself. The family business carries the name of the late Ch Abdur Rahman Advocate. The company is a private limited company fully owned by the family, and has worked in construction and land development for over a decade.",
    facts: [
      { label: "Owner & developer", value: "Bin Abdur Rahman (Pvt) Ltd" },
      { label: "CEO", value: "Mr Abid Rahman (former Major)" },
      { label: "Head office", value: "Rahman Farms, Burma Stop, Tarlai Kalan, Lehtrar Road" },
      { label: "Developer phone", value: "+92 51 2247010-011" },
      { label: "Developer email", value: "info@binabdurrahman.com" },
      { label: "Head of sales (press report)", value: "Faisal Khalil" },
    ],
    projects: [
      { label: "A&A Development Management (Pvt) Ltd", value: "Builds the roads and buildings at Rahman Enclave, with its own project staff and heavy machinery" },
      { label: "Techni-Crete Solutions", value: "Pre-cast materials, blocks and ready walls; supplies all of Rahman Enclave's pre-cast needs" },
      { label: "Rahman Filling Station", value: "Started as a CNG business; petrol pump on Lehtrar Road with Attock Petroleum; contracts with universities and government bodies" },
      { label: "Rahman MediCare", value: "Medical facility on Lehtrar Road under the Trust; free medical camps and subsidised medicines" },
      { label: "Ch Abdur Rahman Memorial Trust", value: "Family-funded charity: scholarships, healthcare, help for the under-privileged" },
      { label: "Fornax Fine Construction", value: "Commercial, residential and mixed-use high-rise construction" },
    ],
    statusNote:
      "CDA issued a show-cause notice on 16 Mar 2026 asking the developer to transfer about 18 Kanal of land to CDA. Ask for the latest position in writing.",
    notes: [
      "Mr Abid Rahman, a former Major in the Pakistan Armed Forces, is CEO and has led the group since it began. At Rahman Enclave the company has built the infrastructure of the almost 700-Kanal project: roads, drainage, electrification, parks, a sports complex and mosques.",
      "Vision: to be among the leaders in real estate, with professionalism, speed, quality, commitment and stability, and lasting ties with employees and partners.",
      "Mission: to overcome challenges and deliver excellence in real estate development, management and investment, with the highest standard of service.",
      "Values: professionalism and excellence; innovation and creativity; commitment and loyalty; integrity, transparency and accountability; customer focus; commitment to the community.",
    ],
  },
  progress: {
    timeline: [
      { when: "Jan 2017", update: "First layout plan approved by CDA (571.2 Kanal)" },
      { when: "Jul 2018", update: "Second layout plan approved (690 Kanal)" },
      { when: "Dec 2019", update: "CDA NOC issued" },
      { when: "Apr to May 2022", update: "Extended layout plan drawn and approved (705.68 Kanal)" },
      { when: "Press report (undated)", update: "About 50% developed; most houses, shops and parks finished; Sui gas in process" },
      { when: "2025", update: "CDA notices on land transfer (Mar, Apr, Sep)" },
      { when: "Mar 2026", update: "CDA show-cause notice; 10 days to comply" },
      { when: "Nov 2026", update: "New triple-storey houses listed with water, electricity and gas meters" },
    ],
  },
  facilities: [
    { title: "Gated & secure", text: "Gated community with 24/7 surveillance and CCTV." },
    { title: "Grand mosque", text: "Mosque on the main boulevard." },
    { title: "Sports", text: "Sports complex and indoor gym for women." },
    { title: "Parks", text: "Family parks and 113 Kanal of open space." },
    { title: "Water", text: "Water filtration plant and water supply." },
    { title: "Utilities", text: "Electricity; Sui gas connections now listed in houses." },
    { title: "Health", text: "Ch Abdur Rahman Trust office for first aid and emergencies; Rahman MediCare nearby." },
    { title: "Education", text: "Educational plot and school site." },
    { title: "Community", text: "Community club and marriage hall." },
    { title: "Services", text: "Sewage treatment plant and solid waste point." },
    { title: "Shopping", text: "Main and Class-III commercial areas." },
    { title: "Graveyard", text: "14.10 Kanal graveyard." },
  ],
  costs: {
    rows: [
      { label: "Possession", value: "Plots listed as balloted with possession; confirm for each plot" },
      { label: "Transfer fee", value: "Confirm with developer" },
      { label: "Development / utility charges", value: "Confirm with developer" },
      { label: "Government taxes", value: "Advance tax and stamp duty: confirm" },
      { label: "Building plan", value: "Confirm approving office" },
    ],
    verifySteps: [
      "Get the plot number, size and seller's CNIC.",
      "Confirm ownership and dues at the Rahman Enclave office.",
      "Match the plot to the CDA-approved layout plan.",
      "Check possession on site.",
      "Transfer at the developer's office with both parties present.",
    ],
  },
  booking: {
    title: "How to Buy",
    steps: [
      { title: "Choose type & size", text: "5 Marla to Rahman Villas, or a commercial plot." },
      { title: "Visit the plot", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Ownership, dues, possession and CDA status." },
      { title: "Pay & transfer", text: "Token, then full payment at transfer." },
    ],
    documents: [
      "CNIC copy (NICOP for overseas)",
      "Passport-size photographs",
      "Seller's allotment / transfer documents",
      "Payment receipts",
    ],
  },
  faqTitle: "Rahman Enclave: Frequently Asked Questions",
  faq: [
    { q: "Who owns Rahman Enclave?", a: "Bin Abdur Rahman (Pvt) Ltd, a family company led by CEO Mr Abid Rahman." },
    { q: "Is it CDA approved?", a: "Yes. CDA issued the NOC on 31 Dec 2019 and approved the extended layout plan on 6 May 2022. CDA also sent a show-cause notice on 16 Mar 2026, so check its status before paying." },
    { q: "Where is it?", a: "On Khanna-Lehtrar Road near Burma Stop, Tarlai Kalan, Zone IV, Islamabad." },
    { q: "How big is it?", a: "705.68 Kanal, with 575 residential plots, 53 commercial plots and 5 apartment sites." },
    { q: "What plot sizes are there?", a: "25x50 (5 Marla), 30x60 (8 Marla), 35x70 (10 Marla), 40x80 (14 Marla), 50x90 (1 Kanal) and 92.5x75 Rahman Villas." },
    { q: "Are there sectors or blocks?", a: "No, not yet." },
    { q: "Is there an installment plan?", a: "No plan is published; plots are bought on resale." },
    { q: "What do plots cost?", a: "November 2026 listings: about PKR 2.2 crore for 10 Marla and PKR 2.42 crore for 14 Marla." },
    { q: "Is there gas?", a: "An older report said Sui gas was in process; 2026 house listings mention gas meters." },
  ],
  disclaimer:
    "Information only, based on binabdurrahman.com, CDA's approved layout plan and records, and resale listings (checked November 2026). Prices, approvals and terms can change: confirm with Bin Abdur Rahman (Pvt) Ltd and CDA before you pay.",
  seo: {
    title: "Rahman Enclave Islamabad 2026 | Plot Sizes, Prices, CDA NOC",
    description:
      "Rahman Enclave on Lehtrar Road, Zone IV: 5 Marla to 1.5 Kanal plots, resale prices, CDA NOC and layout plan, master plan and FAQ. Free site visit with Season Marketing.",
  },
});