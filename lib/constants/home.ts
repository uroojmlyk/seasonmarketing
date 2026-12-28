// FILE PATH: lib/constants/home.ts   (REPLACE)
import { allProperties, NAV_CITIES } from "@/lib/constants/data";
import type { Property } from "@/lib/constants/data";
import { formatPkr } from "@/lib/formatters/currency";

/* ------------------------------------------------------------------ */
/* Home page ka saara data ab allProperties (lib/constants/data.ts)     */
/* se aata hai, taake counts, prices aur links hamesha real hon.        */
/* ------------------------------------------------------------------ */

export interface CityItem {
  name: string;
  slug: string;
  image: string;
  buyCount: number;
  rentCount: number;
  startingPrice: string; // buy listings ka sab se sasta
}

export interface AreaItem {
  name: string;
  location: string;
  city: string;
  cityName: string;
  count: number;
  startingPrice: string;
  image: string;
  imageFocus?: string;
  imageTransform?: string;
}

export interface GuideItem {
  slug: string;
  title: string;
  category: string;
  image: string;
  readTime: string;
  author: string;
  updated: string;
}

const CITY_IMAGES: Record<string, string> = {
  lahore: "/images/lahore.jpg",
  karachi: "/images/karachi.jpg",
  islamabad: "/images/islamabad.jpg",
  peshawar: "/images/peshawar.jpg",
  quetta: "/images/quetta.jpg",
};

const minPrice = (list: Property[]) =>
  list.length
    ? `PKR ${formatPkr(Math.min(...list.map((p) => p.priceValue)))}`
    : "";

export const cities: CityItem[] = NAV_CITIES.map((c) => {
  const inCity = allProperties.filter((p) => p.city === c.slug);
  const buy = inCity.filter((p) => p.intent === "buy");
  return {
    name: c.name,
    slug: c.slug,
    image: CITY_IMAGES[c.slug],
    buyCount: buy.length,
    rentCount: inCity.length - buy.length,
    startingPrice: minPrice(buy),
  };
});

export const areas: AreaItem[] = (() => {
  const groups = new Map<string, Property[]>();
  allProperties.forEach((p) => {
    const g = groups.get(p.location);
    if (g) g.push(p);
    else groups.set(p.location, [p]);
  });
  return Array.from(groups.entries()).map(([location, list]) => {
    const buy = list.filter((p) => p.intent === "buy");
    const cover = buy.find((p) => p.type === "house") || buy[0] || list[0];
    const cityName =
      NAV_CITIES.find((c) => c.slug === list[0].city)?.name || "";
    return {
      name: location.split(",")[0].trim(),
      location,
      city: list[0].city,
      cityName,
      count: list.length,
      startingPrice: minPrice(buy),
      image: cover.image,
      imageFocus: cover.imageFocus,
      imageTransform: cover.imageTransform,
    };
  });
})();

// Dhyan: ye ginti sample listings ki hai, page par "live listings" ke taur par na dikhayein
export const heroStats = {
  listings: allProperties.length,
  cities: NAV_CITIES.length,
  areas: areas.length,
  forSale: allProperties.filter((p) => p.intent === "buy").length,
  forRent: allProperties.filter((p) => p.intent === "rent").length,
};

export const heroCities = NAV_CITIES.map((c) => c.name);

export const popularSearches = [
  {
    label: "Houses in Lahore",
    href: "/properties?city=lahore&intent=buy&category=homes&type=house",
  },
  {
    label: "Flats in Karachi",
    href: "/properties?city=karachi&intent=buy&category=homes&type=flat",
  },
  {
    label: "Plots in Islamabad",
    href: "/properties?city=islamabad&intent=buy&category=plots",
  },
  {
    label: "Commercial in Peshawar",
    href: "/properties?city=peshawar&intent=buy&category=commercial",
  },
  {
    label: "Homes for Rent in Quetta",
    href: "/properties?city=quetta&intent=rent&category=homes",
  },
];

// Har city se barabar listings (round robin), taake home par ek hi shehar na chhaye
export function pickDiverse(list: Property[], n: number): Property[] {
  const byCity = new Map<string, Property[]>();
  list.forEach((p) => {
    const g = byCity.get(p.city);
    if (g) g.push(p);
    else byCity.set(p.city, [p]);
  });
  const queues = Array.from(byCity.values());
  const out: Property[] = [];
  let i = 0;
  while (out.length < n && queues.some((q) => q.length)) {
    const q = queues[i % queues.length];
    if (q.length) out.push(q.shift()!);
    i++;
  }
  return out;
}

// buy / rent pages ab bhi `properties` import karte hain, isliye yeh export rakha hai
export const properties: Property[] = [
  ...pickDiverse(
    allProperties.filter((p) => p.intent === "buy" && p.promoted),
    6
  ),
  ...pickDiverse(
    allProperties.filter((p) => p.intent === "rent" && p.promoted),
    6
  ),
];

export const guides: GuideItem[] = [
  {
    slug: "buyer-safety-checklist",
    title: "Property buyer safety checklist before you pay anything",
    category: "Safety",
    image: "/images/guide-1.jpg",
    readTime: "6 min read",
    author: "Season Marketing Team",
    updated: "Updated Oct 2026",
  },
  {
    slug: "rent-agreement-basics",
    title: "Rent agreement basics every tenant should understand",
    category: "Renting",
    image: "/images/guide-2.jpg",
    readTime: "5 min read",
    author: "Season Marketing Team",
    updated: "Updated Oct 2026",
  },
  {
    slug: "how-to-write-a-great-listing",
    title: "How to write a great listing that gets real enquiries",
    category: "Selling",
    image: "/images/guide-3.jpg",
    readTime: "4 min read",
    author: "Season Marketing Team",
    updated: "Updated Oct 2026",
  },
];