// FILE PATH: app/(public)/societies/[slug]/page.tsx   (NEW)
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
    title: society.seo.title,
    description: society.seo.description,
    alternates: { canonical: `/societies/${society.slug}` },
    openGraph: { title: society.seo.title, description: society.seo.description, type: "website" },
  };
}

export default async function SocietyDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const society = await getSociety(slug);
  if (!society) notFound();

  return <SocietyPage society={society} view="default" />;
}