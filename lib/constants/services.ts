// FILE PATH: lib/constants/services.ts   (NEW)
// Season Marketing kya kya karta hai (Master Specification se). Home hero me yehi 8 khane dikhte hain.
// Naam ya link badalna ho to sirf yahan badlo.
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faBuilding, faBullhorn, faCity, faHouse, faKey, faMapLocationDot, faTag, faUserTie } from "@fortawesome/free-solid-svg-icons";

export interface Service {
  title: string;
  text: string;
  href: string;
  icon: IconDefinition;
}

export const SERVICES: Service[] = [
  { title: "Buy", text: "Houses, flats, plots and shops", href: "/buy", icon: faHouse },
  { title: "Rent", text: "Homes and offices to rent", href: "/rent", icon: faKey },
  { title: "Sell", text: "Post your property for sale or rent", href: "/dashboard/listings/new", icon: faTag },
  { title: "New projects", text: "View towers and floors in 3D", href: "/projects", icon: faBuilding },
  { title: "Societies", text: "Payment plans and NOC status", href: "/societies", icon: faCity },
  { title: "Agents", text: "Find an agent in your city", href: "/agents", icon: faUserTie },
  { title: "Map search", text: "See listings on the map", href: "/map-search", icon: faMapLocationDot },
  { title: "Advertise", text: "Promote a listing or project", href: "/advertise", icon: faBullhorn },
];