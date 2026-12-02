// FILE PATH: app/(dashboard)/dashboard/developer/edit/[id]/page.tsx   (NEW folder + file)
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSpinner } from "@fortawesome/free-solid-svg-icons";
import DeveloperProjectForm from "@/features/properties/components/DeveloperProjectForm";

export default function EditDeveloperProjectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/projects/${id}`, { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) throw new Error(data?.error ?? "Project not found.");
        if (!cancelled) setProject(data.data.project);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load project.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-50">
        <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm font-bold text-red-600">{error || "Project not found."}</p>
        <Link href="/dashboard/developer" className="mt-4 inline-block text-sm font-bold text-brand-600 hover:underline">
          Back to My Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/dashboard/developer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back
          </Link>
          <h1 className="mt-4 text-3xl font-black text-ink">Edit Project</h1>
          <p className="text-sm text-neutral-500">
            Saved changes send the project for admin review again.
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <DeveloperProjectForm
          initialData={project}
          cancelHref="/dashboard/developer"
          onSuccess={() => {
            router.push("/dashboard/developer");
            router.refresh();
          }}
        />
      </main>
    </div>
  );
}