// FILE PATH: app/(public)/societies/[slug]/overseas/page.tsx   (NEW folder + file)
//
// Overseas buyer variant: legal aur developer pehle, price baad me (guideline section 8).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSociety, SOCIETY_REGISTRY } from "@/lib/constants/societies";
import { SocietyPage } from "@/features/societies/components/SocietyPage";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return SOCIETY_REGISTRY.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const society = await getSociety(slug);
  if (!society) return { title: "Society not found | Season Marketing" };

  return {
    title: `Overseas Buyers: ${society.name} | Season Marketing`,
    description: `${society.name} for overseas Pakistanis: legal status, developer, payment plans and booking from abroad.`,
    // Duplicate content se bachne ke liye canonical main page par
    alternates: { canonical: `/societies/${society.slug}` },
  };
}

export default async function SocietyOverseasPage({ params }: { params: Params }) {
  const { slug } = await params;
  const society = await getSociety(slug);
  if (!society) notFound();

  return <SocietyPage society={society} view="overseas" />;
}