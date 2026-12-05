// FILE PATH: lib/constants/societies/registry.ts   (FINAL)
import type { CitySlug, SocietyMeta } from "./types";

export const CITIES: { slug: CitySlug; label: string }[] = [
  { slug: "lahore", label: "Lahore" },
  { slug: "islamabad", label: "Islamabad" },
];

export const SOCIETY_REGISTRY: SocietyMeta[] = [
  // ───── Lahore ─────
  {
    slug: "ruda-ravi-city-lahore",
    name: "RUDA Ravi City",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "government",
    nocLabel: "Government of Punjab (RUDA)",
    startsFrom: { label: "Enclave 3 Marla", value: "PKR 36 lakh" },
    sizes: "3 Marla to 1 Kanal, farmhouses, commercial",
    authority: "RUDA",
    cardSummary:
      "Government riverfront megaproject with Chahar Bagh, Enclave and Reva on the Ring Road and M-2.",
  },
  {
    slug: "etihad-town-lahore",
    name: "Etihad Town",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "approved",
    nocLabel: "LDA approved · LDA/DMP-I/1683",
    startsFrom: { label: "Phase 4, 5 Marla", value: "PKR 59 lakh" },
    sizes: "3 Marla to 2 Kanal, commercial 4 to 8 Marla",
    authority: "LDA",
    cardSummary:
      "Four-phase LDA-approved community by Etihad Group on Raiwind Road, Jia Bagga Road and Chenab Road.",
  },
  {
    slug: "new-lahore-city-zaitoon-city-lahore",
    name: "New Lahore City & Zaitoon City",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "approved",
    nocLabel: "LDA approved (reported) · LDA/DMP-III/1961",
    startsFrom: { label: "Zaitoon City, 3 Marla", value: "PKR 22.5 lakh" },
    sizes: "3 to 20 Marla, villas, commercial",
    authority: "LDA",
    cardSummary:
      "Two Zaitoon Group projects on Main Canal Bank Road with possession in several enclaves.",
  },
  {
    slug: "lahore-smart-city-lahore",
    name: "Lahore Smart City",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "approved",
    nocLabel: "LDA NOC Feb 2021 · NHA NOC",
    startsFrom: { label: "Executive, 5 Marla", value: "PKR 26.85 lakh" },
    sizes: "3.5 Marla to 1 Kanal, villas, commercial",
    authority: "LDA, NHA",
    cardSummary:
      "About 20,000 Kanal smart city near Kala Shah Kaku Interchange on the M-2 with Ring Road access.",
  },
  {
    slug: "citi-housing-all-projects-lahore",
    name: "Citi Housing (All Projects)",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "partial",
    nocLabel: "Approved by local authority, varies by city",
    startsFrom: { label: "Kharian, 5 Marla", value: "PKR 24.5 lakh" },
    sizes: "5 Marla to 2 Kanal, Tower 21 apartments",
    authority: "GDA, FDA, MDA, TMA",
    cardSummary:
      "Six Citi Housing societies across Punjab plus Tower 21 apartments in Lahore, each with its own plan.",
  },
  {
    slug: "central-park-housing-scheme-lahore",
    name: "Central Park Housing Scheme",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "unconfirmed",
    nocLabel: "LDA approved per listings (confirm)",
    startsFrom: { label: "Block J, 3.5 Marla", value: "PKR 34.9 lakh" },
    sizes: "3.5 Marla to 2 Kanal, townhouses, commercial",
    authority: "LDA",
    cardSummary:
      "About 9,500 Kanal scheme on Ferozepur Road with developed blocks and new plots in Block J.",
  },
  {
    slug: "union-town-lahore",
    name: "Union Town",
    city: "lahore",
    cityLabel: "Lahore",
    nocState: "unconfirmed",
    nocLabel: "LDA approved (NOC number not published)",
    startsFrom: { label: "3 Marla", value: "PKR 75 lakh" },
    sizes: "3, 5, 10, 20 Marla, commercial 2 to 10 Marla",
    authority: "LDA",
    cardSummary:
      "Gated community by Union Developers at Abdul Sattar Edhi Road and Pine Avenue on a 2-year plan.",
  },

  // ───── Islamabad ─────
  {
    slug: "bahria-enclave-ii-islamabad",
    name: "Bahria Enclave II",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "CDA approved",
    startsFrom: { label: "5 Marla (2021 schedule)", value: "PKR 35 lakh" },
    sizes: "5 Marla to 4 Kanal, farm houses, commercial",
    authority: "CDA",
    cardSummary:
      "1,180-kanal CDA-approved Phase II of Bahria Enclave on Angoori Road, off the Murree Expressway, opposite Bahria Golf City.",
  },
  {
    slug: "b-17-multi-gardens-islamabad",
    name: "B-17 Multi Gardens",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "partial",
    nocLabel: "Phase 1 CDA sector · Phase 2 NOC pending",
    startsFrom: { label: "Phase 2, 5 Marla", value: "PKR 30.8 lakh" },
    sizes: "5 Marla to 1 Kanal, apartments, shops, villas",
    authority: "CDA, MPCHS",
    cardSummary:
      "CDA sector B-17 at the foot of the Margalla Hills between GT Road and the M-1, plus Multi Gardens Phase 2 on Chakri Road.",
  },
  {
    slug: "dha-homes-islamabad",
    name: "DHA Homes",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "DHA (own statutory authority)",
    startsFrom: { label: "5 Marla resale", value: "PKR 65 lakh" },
    sizes: "5 Marla single storey, 8 Marla double storey",
    authority: "DHA Islamabad-Rawalpindi",
    cardSummary:
      "Ready-built 5 and 8 Marla houses by DHA in the centre of DHA Valley (Phase 7), Lily and Oleander blocks. Resale only.",
  },
  {
    slug: "gandhara-city-islamabad",
    name: "Gandhara City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "RDA approved (NOC number not published)",
    startsFrom: { label: "5 Marla", value: "PKR 25 lakh" },
    sizes: "5, 7, 9 Marla, 1 Kanal; commercial 5 & 7 Marla",
    authority: "RDA",
    cardSummary:
      "Compact 400-Kanal RDA-approved society next to Mumtaz City, near the New Islamabad Airport.",
  },
  {
    slug: "airport-green-garden-islamabad",
    name: "Airport Green Garden",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "RDA approved (NOC number not published)",
    startsFrom: { label: "5 Marla (2020 rate)", value: "PKR 32 lakh" },
    sizes: "5 Marla to 1 Kanal, farmhouses, commercial",
    authority: "RDA",
    cardSummary:
      "RDA-approved society on Kashmir Highway next to Top City-1, near the new airport, on a 2-year plan.",
  },
  {
    slug: "faisal-town-phase-1-islamabad",
    name: "Faisal Town Phase 1",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "RDA approved",
    startsFrom: { label: "Block B-1, 5 Marla", value: "PKR 80.2 lakh" },
    sizes: "5 Marla - 1 Kanal, commercial",
    authority: "RDA",
    cardSummary:
      "4,735-Kanal RDA-approved society in Sector F-18 on Rawalpindi-Kohat Road, beside the M-1. Possession in A, B, C; new B-1 on installments.",
  },
  {
    slug: "faisal-town-phase-2-islamabad",
    name: "Faisal Town Phase 2",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "unconfirmed",
    nocLabel: "NOC in progress (not RDA approved)",
    startsFrom: { label: "5.56 Marla", value: "PKR 27.9 lakh" },
    sizes: "5 Marla - 2 Kanal, commercial",
    authority: "RDA (pending)",
    cardSummary:
      "About 80,000 Kanal society at Thalian Interchange (M-2), 9 blocks, NOC in progress. Down payment from PKR 13.35 lakh.",
  },
  {
    slug: "blue-world-city-islamabad",
    name: "Blue World City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "unconfirmed",
    nocLabel: "Final RDA NOC not shown on website",
    startsFrom: { label: "5 Marla", value: "On request" },
    sizes: "5 Marla - 1 Kanal, commercial, apartments, villas",
    authority: "RDA (pending)",
    cardSummary:
      "BGC-IGC Consortium's flagship 'Pak-China Friendly City' next to the M-2 on the CPEC route, with 17 blocks and tourist attractions.",
  },
  {
    slug: "rahman-enclave-islamabad",
    name: "Rahman Enclave",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "unconfirmed",
    nocLabel: "Planned under CDA by-laws (confirm)",
    startsFrom: { label: "Ask developer", value: "On request" },
    sizes: "Residential plots (ask for current sizes)",
    authority: "CDA (by-laws)",
    cardSummary:
      "Flagship gated community by Bin Abdur Rahman (Pvt) Ltd on Lehtrar Road, Zone IV, Islamabad. 705.68 Kanal.",
  },
  {
    slug: "al-hamra-avenue-islamabad",
    name: "Al-Hamra Avenue",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "partial",
    nocLabel: "CDA NOC 2008 · development delayed since 2012",
    startsFrom: { label: "Price", value: "Not published" },
    sizes: "Plot sizes not published",
    authority: "CDA",
    cardSummary:
      "A housing scheme off Lehtrar Road in Zone V of Islamabad, sponsored by Al-Hamra Avenue (Pvt) Ltd, with Habib Rafiq (Pvt) Ltd as the development contractor.",
  },
  {
    slug: "al-makkah-city-islamabad",
    name: "Al-Makkah City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "unconfirmed",
    nocLabel: "CDA layout approved · NOC: confirm",
    startsFrom: { label: "Block B, 7 Marla (resale)", value: "PKR 55 lakh" },
    sizes: "4.5 Marla to 18 Marla, 1 Kanal",
    authority: "CDA",
    cardSummary:
      "The flagship project of Brothers Construction YK (Pvt) Ltd, on Japan Road (Mehfooz Shaheed Road) in CDA Zone V, next to OPF Valley.",
  },
  {
    slug: "faisal-hills-islamabad",
    name: "Faisal Hills",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "RDA final NOC · 11,823 Kanal",
    startsFrom: { label: "5 Marla from", value: "PKR 3,500,000" },
    sizes: "5 Marla to 2 Kanal, apartments",
    authority: "RDA",
    cardSummary:
      "An RDA-approved society by Faisal Town Group on the main GT Road (N-5) near Taxila, with about 32,000 residential and commercial plots from 5 Marla to 2 Kanal.",
  },
  {
    slug: "faisal-margalla-city-islamabad",
    name: "Faisal Margalla City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "RDA approved · 3,671.41 Kanal",
    startsFrom: { label: "5.56 Marla from", value: "PKR 75 lakh" },
    sizes: "5.56 Marla to 1 Kanal, commercial",
    authority: "RDA",
    cardSummary:
      "An RDA-approved society by Faisal Town Group, launched in 2018 on the main GT Road (N-5) next to Multi Gardens B-17, at the foothills of the Margalla Hills.",
  },
  {
    slug: "kingdom-valley-islamabad",
    name: "Kingdom Valley",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "partial",
    nocLabel: "PHATA approved · not RDA",
    startsFrom: { label: "5 Marla from", value: "PKR 1,245,000" },
    sizes: "3.5 Marla to 1 Kanal, villas, farmhouses",
    authority: "PHATA",
    cardSummary:
      "A housing society of about 15,000 kanals by Kingdom Group, near the New Islamabad International Airport and the M-2 Chakri Interchange, linked with the Naya.",
  },
  {
    slug: "mumtaz-city-islamabad",
    name: "Mumtaz City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "RDA NOC · 9 Oct 2018",
    startsFrom: { label: "Chenab Block, 8 Marla", value: "PKR 1.5 crore" },
    sizes: "5 Marla to 1.8 Kanal, farmhouses",
    authority: "RDA",
    cardSummary:
      "A walled, master-planned community on Kashmir Highway, about 10 minutes from the New Islamabad International Airport, planned by a renowned team of town.",
  },
  {
    slug: "nova-city-islamabad",
    name: "NOVA City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "unconfirmed",
    nocLabel: "approvals in process",
    startsFrom: { label: "Designer villa from", value: "PKR 11,900,000" },
    sizes: "5 Marla to 1 Kanal, villas",
    authority: "Not stated",
    cardSummary:
      "A master-planned residential community by NOVA Group on Main GT Road near the twin cities, with residential and commercial plots, designer villas, a gated.",
  },
  {
    slug: "new-city-paradise-islamabad",
    name: "New City Paradise",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "PHATA approved (4,256 kanals)",
    startsFrom: { label: "Plots from", value: "PKR 1,475,000" },
    sizes: "2.5 Marla to 8 Kanal, commercial",
    authority: "PHATA",
    cardSummary:
      "A housing society by the developers of New City Wah, on the 330-ft GT Road next to the CPEC route, Burhan Interchange and the M-1 Motorway.",
  },
  {
    slug: "park-view-city-islamabad",
    name: "Park View City",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "approved",
    nocLabel: "CDA approved",
    startsFrom: { label: "Plots from", value: "PKR 3,500,000" },
    sizes: "3.5 Marla to 2 Kanal, apartments",
    authority: "CDA",
    cardSummary:
      "A CDA-approved housing project by Vision Group in Zone IV, Islamabad (formerly Malot), known for its dancing fountains.",
  },
  {
    slug: "taj-residencia-islamabad",
    name: "TAJ Residencia",
    city: "islamabad",
    cityLabel: "Islamabad",
    nocState: "partial",
    nocLabel: "RDA approved (per developer)",
    startsFrom: { label: "5 Marla villas", value: "PKR 2.5 crore" },
    sizes: "5 Marla, villas, apartments, commercial",
    authority: "RDA",
    cardSummary:
      "An RDA-approved, gated housing society on Link Road I-14, next to CDA Sectors I-14 & I-15, by the Sardar Group of Companies, the builders of The Centaurus.",
  },
];

export function getSocietyMeta(slug: string): SocietyMeta | undefined {
  return SOCIETY_REGISTRY.find((s) => s.slug === slug);
}

export function getSocietiesByCity(city: CitySlug): SocietyMeta[] {
  return SOCIETY_REGISTRY.filter((s) => s.city === city);
}

export function getActiveCities() {
  return CITIES.filter((c) => getSocietiesByCity(c.slug).length > 0);
}