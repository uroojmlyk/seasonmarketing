// FILE PATH: app/(dashboard)/dashboard/listings/page.tsx   (NEW)
// "My listings": sab roles ke liye ek hi page (Owner, Investor, Agent, Agency, Consultant, Company, Builder, Developer).
import type { Metadata } from "next";
import MyListings from "@/features/dashboard/components/MyListings";

export const metadata: Metadata = { title: "My listings | Season Marketing" };

export default function MyListingsPage() {
  return <MyListings />;
}