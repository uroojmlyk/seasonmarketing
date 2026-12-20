// FILE PATH: app/(public)/projects/[slug]/page.tsx   (NEW)
// High-rise project: 3D explorer (Location > Towers > Floor plan > Apartment) aur neeche details.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS, getProject } from "@/lib/constants/projects";
import ProjectExplorer from "@/features/projects/components/ProjectExplorer";
import ProjectDetails from "@/features/projects/components/ProjectDetails";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return { title: "Project not found | Season Marketing" };
  return {
    title: p.seo.title,
    description: p.seo.description,
    alternates: { canonical: `/projects/${p.slug}` },
    // Demo project search me na aaye
    robots: p.demo ? { index: false, follow: true } : undefined,
    openGraph: { title: p.seo.title, description: p.seo.description, images: [p.coverImage] },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return (
    <>
      <ProjectExplorer project={project} />
      <ProjectDetails project={project} />
    </>
  );
}