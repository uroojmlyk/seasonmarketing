// FILE PATH: lib/constants/societies/rahman-enclave-islamabad.ts   (NEW)
import { defineSociety, STANDARD_DOCUMENTS } from "./define";

export default defineSociety("rahman-enclave-islamabad", {
  summary:
    "The flagship gated community of Bin Abdur Rahman (Pvt) Ltd on Lehtrar Road, Zone IV, Islamabad. Planned under CDA by-laws to international standards of urban development, in a serene setting between Islamabad and Rawalpindi.",
  plansPeriod: "Ask developer for current schedule",
  updated: "December 2026",
  heroFacts: [
    { label: "Location", value: "Lehtrar Road, Zone IV" },
    { label: "Developer", value: "Bin Abdur Rahman (Pvt) Ltd" },
    { label: "Total area", value: "705.68 Kanal" },
    { label: "Plot sizes", value: "Residential plots" },
    { label: "NOC", value: "Planned under CDA by-laws" },
  ],
  caution:
    "Prices and payment plans are not published on the source page. Ask Bin Abdur Rahman (Pvt) Ltd for the current price list and confirm the CDA status before any payment.",
  planIntro: {
    title: "Residential plots only",
    text: "Residential plots planned under CDA by-laws. Ask the developer for the current sizes and payment plan.",
  },
  blocks: [
    {
      id: "residential",
      name: "Residential Plots",
      kicker: "Planned under CDA by-laws",
      group: "Residential",
      sizes: "Ask developer",
      payment: "Ask developer",
      startsFrom: "Ask developer",
      intro:
        "The society offers residential plots planned to international standards of urban development, with a serene setting between Islamabad and Rawalpindi.",
      askNote: "Ask Bin Abdur Rahman (Pvt) Ltd for current plot sizes and prices.",
    },
  ],
  legal: {
    rows: [
      { label: "Location", value: "Lehtrar Road, Zone IV, Islamabad" },
      { label: "Developer", value: "Bin Abdur Rahman (Pvt) Ltd" },
      { label: "Planning basis", value: "CDA by-laws" },
      { label: "Total area", value: "705.68 Kanal" },
    ],
    statement:
      "Rahman Enclave is planned under CDA by-laws to international standards of urban development.",
    warning:
      "Confirm the CDA status and any NOC documents with the developer before payment.",
  },
  location: {
    intro:
      "On Lehtrar Road, Zone IV, Islamabad, in a serene setting between Islamabad and Rawalpindi.",
    driveTimes: [
      { time: "On", label: "Lehtrar Road" },
      { time: "Between", label: "Islamabad & Rawalpindi" },
    ],
    nearby: ["Lehtrar Road", "Zone IV", "Islamabad", "Rawalpindi"],
    mapQuery: "Rahman Enclave Lehtrar Road Islamabad",
  },
  masterPlan: {
    title: "Rahman Enclave Master Plan",
    description:
      "705.68 Kanal planned under CDA by-laws, offering residential plots in a serene setting on Lehtrar Road.",
    glance: [
      { label: "Total area", value: "705.68 Kanal" },
      { label: "Location", value: "Lehtrar Road, Zone IV" },
      { label: "Plots", value: "Residential" },
      { label: "Planning", value: "CDA by-laws" },
    ],
    blockMaps: ["Overall master plan"],
  },
  developer: {
    title: "Owner & Developer: Bin Abdur Rahman (Pvt) Ltd",
    summary:
      "Rahman Enclave is the flagship gated community of Bin Abdur Rahman (Pvt) Ltd.",
    facts: [
      { label: "Developer", value: "Bin Abdur Rahman (Pvt) Ltd" },
      { label: "Flagship project", value: "Rahman Enclave" },
    ],
    projects: [{ label: "Rahman Enclave", value: "Lehtrar Road, Islamabad" }],
  },
  progress: {
    timeline: [
      { when: "Current", update: "Ask the developer for the latest development status." },
    ],
  },
  facilities: [
    { title: "Security", text: "Gated community." },
    { title: "Planning", text: "Under CDA by-laws." },
    { title: "Setting", text: "Serene location between Islamabad and Rawalpindi." },
  ],
  costs: {
    rows: [
      { label: "Plot price", value: "Ask developer" },
      { label: "Development charges", value: "Confirm with developer" },
      { label: "Transfer fee", value: "Confirm" },
      { label: "Government taxes", value: "Confirm" },
    ],
    verifySteps: [
      "Get the plot number and seller's CNIC.",
      "Confirm ownership and dues with Bin Abdur Rahman (Pvt) Ltd.",
      "Check the CDA status.",
      "Transfer at the society office.",
    ],
  },
  booking: {
    steps: [
      { title: "Choose a plot", text: "Ask for available sizes." },
      { title: "Visit", text: "Free site visit with Season Marketing." },
      { title: "Verify", text: "Ownership, dues and CDA status." },
      { title: "Pay & transfer", text: "As per the developer's plan." },
    ],
    documents: STANDARD_DOCUMENTS,
  },
  faqTitle: "Rahman Enclave Islamabad: Frequently Asked Questions",
  faq: [
    { q: "Who is the developer?", a: "Bin Abdur Rahman (Pvt) Ltd." },
    { q: "Where is it?", a: "Lehtrar Road, Zone IV, Islamabad, between Islamabad and Rawalpindi." },
    { q: "What sizes are available?", a: "Residential plots; ask the developer for current sizes." },
    { q: "What is the payment plan?", a: "Ask Bin Abdur Rahman (Pvt) Ltd for the current schedule." },
  ],
  disclaimer:
    "Information only, based on published details for Rahman Enclave (checked December 2026). Prices and approvals can change - confirm with Bin Abdur Rahman (Pvt) Ltd before you pay.",
  seo: {
    title: "Rahman Enclave Islamabad 2026 | Lehtrar Road",
    description:
      "Rahman Enclave Islamabad by Bin Abdur Rahman (Pvt) Ltd on Lehtrar Road, Zone IV. 705.68 Kanal, residential plots planned under CDA by-laws. Book with Season Marketing.",
  },
});