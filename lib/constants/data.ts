// FILE PATH: lib/constants/data.ts   (REPLACE)
// Namoona (sample) listings, jab tak asli listings kaafi na ho jayen. Asli listings hamesha in se upar aati hain.
// - Har shehar + sale / rent ke set me koi tasveer do dafa nahi aati (sab se kam istemal hui tasveer pehle).
// - Map ki jagah har dafa wahi (pehle Math.random tha: server aur browser ka data alag banta tha, page do dafa banta tha).
// - isDummy: true  =>  card par "SOLD OUT" ki laal patti aati hai aur us par call / WhatsApp nahi hota.
export type Availability = "confirmed" | "stale" | "unknown";

export interface Property {
  slug: string;
  title: string;
  price: string;
  priceValue: number;
  location: string;
  image: string;
  beds?: number;
  baths?: number;
  area: string;
  purpose: "For Sale" | "For Rent";
  intent: "buy" | "rent";
  city: string;
  category: string;
  type: string;
  promoted?: boolean;
  availability: Availability;
  updated: string;
  lat?: number;
  lng?: number;
  imageFocus: string;
  imageTransform: string;
  /** Namoona listing (asli nahi) */
  isDummy?: boolean;
  /** Asli listing jo bik gayi ya kiraye par chali gayi */
  closed?: "Sold" | "Rented";
}

export const NAV_CITIES = [
  { slug: "lahore", name: "Lahore" },
  { slug: "karachi", name: "Karachi" },
  { slug: "islamabad", name: "Islamabad" },
  { slug: "rawalpindi", name: "Rawalpindi" },
  { slug: "faisalabad", name: "Faisalabad" },
  { slug: "multan", name: "Multan" },
  { slug: "peshawar", name: "Peshawar" },
  { slug: "quetta", name: "Quetta" },
];

const generateData = (): Property[] => {
  const properties: Property[] = [];

  const img = (...names: string[]) => names.map((n) => `/images/${n}.jpg`);
  // Asal me alag tasveerein (flat-5, house-4, house-5 aur property-4 ek hi file thi, is liye sirf ek rakhi)
  const EXTERIORS = img(
    "house-3", "house-1", "property-1", "house-8", "upper-portion-2", "house-6", "flat-5", "property-6",
    "house-2", "house-7", "project-2", "flat-6", "upper-portion-3", "property-3", "lower-portion-1"
  );
  const APARTMENTS = img("flat-3", "project-1", "flat-2", "islamabadhero", "flat-4", "upper-portion-1", "project-3", "flat-1", "property-2");
  const POOL = {
    houses: EXTERIORS,
    flats: APARTMENTS,
    portions: EXTERIORS,
    farm: img("farm-house-1", "plot-3"),
    penthouse: img("penthouse-1", "property-2"),
    rooms: img("flat-1", "flat-4", "flat-2"),
    plots: img("plot-2", "plot-1"),
    shops: img("shop-1", "shop-3", "shop-2"),
    offices: img("office-2", "office-desk", "office-1", "property-5"),
  };
  // Har dafa woh tasveer jo sab se pehle istemal hui thi (ya abhi tak nahi hui)
  const usedAt = new Map<string, number>();
  let tick = 0;
  const nextImage = (pool: string[]) => {
    const pick = pool.reduce((best, x) => ((usedAt.get(x) ?? -1) < (usedAt.get(best) ?? -1) ? x : best), pool[0]);
    usedAt.set(pick, ++tick);
    return pick;
  };

  // n = har shehar me kitni listings
  const templates = [
    { type: "house", cat: "homes", beds: 5, baths: 5, area: "1 Kanal", basePrice: 4.5, pool: POOL.houses, n: 2 },
    { type: "house", cat: "homes", beds: 3, baths: 3, area: "10 Marla", basePrice: 2.5, pool: POOL.houses, n: 2 },
    { type: "flat", cat: "homes", beds: 3, baths: 3, area: "2000 sq ft", basePrice: 1.8, pool: POOL.flats, n: 1 },
    { type: "flat", cat: "homes", beds: 2, baths: 2, area: "1200 sq ft", basePrice: 1.2, pool: POOL.flats, n: 2 },
    { type: "upper-portion", cat: "homes", beds: 2, baths: 2, area: "5 Marla", basePrice: 1.0, pool: POOL.portions, n: 1 },
    { type: "lower-portion", cat: "homes", beds: 2, baths: 2, area: "5 Marla", basePrice: 1.1, pool: POOL.portions, n: 1 },
    { type: "farm-house", cat: "homes", beds: 4, baths: 4, area: "2 Kanal", basePrice: 6.5, pool: POOL.farm, n: 1 },
    { type: "penthouse", cat: "homes", beds: 4, baths: 4, area: "4000 sq ft", basePrice: 7.0, pool: POOL.penthouse, n: 1 },
    { type: "room", cat: "homes", beds: 1, baths: 1, area: "250 sq ft", basePrice: 0.5, pool: POOL.rooms, n: 1 },
    { type: "residential-plot", cat: "plots", area: "10 Marla", basePrice: 1.8, pool: POOL.plots, n: 1 },
    { type: "commercial-plot", cat: "plots", area: "4 Marla", basePrice: 3.5, pool: POOL.plots, n: 1 },
    { type: "shop", cat: "commercial", area: "500 sq ft", basePrice: 2.5, pool: POOL.shops, n: 1 },
    { type: "office", cat: "commercial", baths: 2, area: "1500 sq ft", basePrice: 3.0, pool: POOL.offices, n: 1 },
  ];

  const citiesData = [
    { slug: "lahore", name: "Lahore", areas: [
      { name: "DHA Phase 6", lat: 31.4697, lng: 74.4118 },
      { name: "Gulberg", lat: 31.5204, lng: 74.3587 },
      { name: "Bahria Town", lat: 31.3667, lng: 74.1833 },
      { name: "Johar Town", lat: 31.4697, lng: 74.2728 },
    ]},
    { slug: "karachi", name: "Karachi", areas: [
      { name: "Clifton", lat: 24.8138, lng: 67.0300 },
      { name: "DHA Phase 8", lat: 24.8000, lng: 67.0667 },
      { name: "Gulshan-e-Iqbal", lat: 24.9200, lng: 67.0900 },
      { name: "PECHS", lat: 24.8700, lng: 67.0600 },
    ]},
    { slug: "islamabad", name: "Islamabad", areas: [
      { name: "F-10", lat: 33.6938, lng: 73.0133 },
      { name: "E-11", lat: 33.6844, lng: 72.9833 },
      { name: "DHA Phase 2", lat: 33.5333, lng: 73.1500 },
      { name: "G-11", lat: 33.6700, lng: 72.9900 },
    ]},
    { slug: "peshawar", name: "Peshawar", areas: [
      { name: "Hayatabad", lat: 33.9900, lng: 71.4300 },
      { name: "University Town", lat: 34.0000, lng: 71.5400 },
      { name: "Saddar", lat: 34.0151, lng: 71.5249 },
      { name: "Regi Model Town", lat: 33.9500, lng: 71.5000 },
    ]},
    { slug: "quetta", name: "Quetta", areas: [
      { name: "Jinnah Town", lat: 30.1900, lng: 67.0200 },
      { name: "Samungli Road", lat: 30.2200, lng: 66.9500 },
      { name: "Saddar", lat: 30.1798, lng: 66.9750 },
      { name: "Airport Road", lat: 30.2500, lng: 66.9300 },
    ]},
  ];

  /** Slug ke number se hamesha ek hi 0..1 value */
  const steady = (n: number, salt: number) => {
    const x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  citiesData.forEach((city, c) => {
    (["buy", "rent"] as const).forEach((intent, k) => {
      templates.forEach((tpl, t) => {
        for (let i = 0; i < tpl.n; i++) {
          // Number purane slugs wala hi hai, taake pehle se save / share kiye link chalte rahein
          const id = (c * 2 + k) * templates.length * 6 + t * 6 + i + 1;
          const area = city.areas[(id * 3 + i + t) % city.areas.length];

          const priceValue = Math.round(intent === "rent" ? tpl.basePrice * 25000 + i * 10000 : (tpl.basePrice + i * 0.3) * 10000000);
          const crore = priceValue / 10000000;
          const price =
            intent === "rent"
              ? `PKR ${priceValue.toLocaleString("en-US")} / month`
              : crore >= 1
                ? `PKR ${Number(crore.toFixed(2))} Crore`
                : `PKR ${Math.round(priceValue / 100000)} Lakh`;

          const beds = tpl.beds ? tpl.beds - i : undefined;
          const baths = tpl.baths ? Math.max(1, tpl.baths - i) : undefined;
          const typeName = tpl.type.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

          properties.push({
            slug: `${city.slug}-${intent}-${tpl.type}-${id}`,
            title: `${beds && tpl.type !== "room" ? `${beds} Bed ` : ""}${typeName} in ${area.name}`,
            price,
            priceValue,
            location: `${area.name}, ${city.name}`,
            image: nextImage(tpl.pool),
            beds,
            baths,
            area: tpl.area,
            purpose: intent === "buy" ? "For Sale" : "For Rent",
            intent,
            city: city.slug,
            category: tpl.cat,
            type: tpl.type,
            // home / buy / rent pages in me se chunte hain
            promoted: i === 0 && t % 2 === 0,
            availability: "unknown",
            updated: "",
            lat: area.lat + (steady(id, 1) - 0.5) * 0.015,
            lng: area.lng + (steady(id, 2) - 0.5) * 0.015,
            imageFocus: "center 45%",
            imageTransform: "none",
            isDummy: true,
          });
        }
      });
    });
  });

  return properties;
};

/** Har shehar se bari bari ek listing: pehle page par saare shehar aur alag tasveerein */
function mixCities(list: Property[]): Property[] {
  const left = [...list];
  const out: Property[] = [];
  while (left.length) {
    // Pichli 11 listings me na aayi ho tasveer, aur pichli listing wala shehar na ho (na mile to jo hai wahi)
    const recent = new Set(out.slice(-11).map((p) => p.image));
    const last = out[out.length - 1]?.city;
    // Saath saath ek jaisi qeemat aur size bhi nahi, warna sab cards ek jaise lagte hain
    const near = new Set(out.slice(-4).map((p) => p.type + p.priceValue));
    let i = left.findIndex((p) => !recent.has(p.image) && p.city !== last && !near.has(p.type + p.priceValue));
    if (i < 0) i = left.findIndex((p) => !recent.has(p.image) && p.city !== last);
    if (i < 0) i = left.findIndex((p) => !recent.has(p.image));
    out.push(...left.splice(Math.max(i, 0), 1));
  }
  return out;
}

export const allProperties: Property[] = mixCities(generateData());

export const cities = [
  { name: "Lahore", slug: "lahore", image: "/images/lahore.jpg", localities: ["DHA Defence", "Gulberg", "Bahria Town", "Model Town", "Johar Town"] },
  { name: "Karachi", slug: "karachi", image: "/images/karachi.jpg", localities: ["Clifton", "DHA", "Gulshan-e-Iqbal", "PECHS", "Bahria Town"] },
  { name: "Islamabad", slug: "islamabad", image: "/images/islamabad.jpg", localities: ["F-10", "DHA", "Bahria Town", "E-11", "G-11"] },
  { name: "Rawalpindi", slug: "rawalpindi", image: "/images/rawalpindi.jpg", localities: ["Bahria Town", "DHA", "Chaklala", "Saddar"] },
  { name: "Faisalabad", slug: "faisalabad", image: "/images/faisalabad.jpg", localities: ["Citi Housing", "D Ground", "Madina Town"] },
  { name: "Multan", slug: "multan", image: "/images/multan.jpg", localities: ["Gulgasht", "DHA", "Wapda Town"] },
  { name: "Peshawar", slug: "peshawar", image: "/images/peshawar.jpg", localities: ["Hayatabad", "University Town", "Saddar"] },
  { name: "Quetta", slug: "quetta", image: "/images/quetta.jpg", localities: ["Jinnah Town", "Samungli Road"] },
];

export const heroCities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad"];

export const popularSearches = [
  { label: "Houses in Lahore", href: "/properties?city=lahore&category=homes" },
  { label: "Apartments in Karachi", href: "/properties?city=karachi&category=homes" },
  { label: "Plots in Islamabad", href: "/properties?city=islamabad&category=plots" },
  { label: "Commercial in Rawalpindi", href: "/properties?city=rawalpindi&category=commercial" },
  { label: "Homes for Rent in Faisalabad", href: "/properties?city=faisalabad&intent=rent" },
];

export const projects = [
  { slug: "sample-project-one", name: "Skyline Residences", developer: "Sample Developer", location: "Islamabad", image: "/images/project-1.jpg", status: "Under construction", startingFrom: "PKR 1.2 Crore" },
  { slug: "sample-project-two", name: "Greenfield Villas", developer: "Sample Developer", location: "Lahore", image: "/images/project-2.jpg", status: "Launching soon", startingFrom: "PKR 3.4 Crore" },
  { slug: "sample-project-three", name: "Harbour Point Towers", developer: "Sample Developer", location: "Karachi", image: "/images/project-3.jpg", status: "Ready for possession", startingFrom: "PKR 85 Lakh" },
];

export const guides = [
  { slug: "buyer-safety-checklist", title: "Property buyer safety checklist before you pay anything", category: "Safety", image: "/images/guide-1.jpg", readTime: "6 min read" },
  { slug: "rent-agreement-basics", title: "Rent agreement basics every tenant should understand", category: "Renting", image: "/images/guide-2.jpg", readTime: "5 min read" },
  { slug: "how-to-write-a-great-listing", title: "How to write a great listing that gets real enquiries", category: "Selling", image: "/images/guide-3.jpg", readTime: "4 min read" },
];