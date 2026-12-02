// FILE PATH: app/(dashboard)/dashboard/developer/new/page.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import DeveloperProjectForm from "@/features/properties/components/DeveloperProjectForm";

export default function NewDeveloperProjectPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/dashboard/developer"
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2 py-1 text-[11px] font-bold text-neutral-600 transition hover:bg-neutral-200"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="h-2.5 w-2.5" />
            Back to My Projects
          </Link>
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Developer · New Project
            </div>
            <h1 className="text-3xl font-black tracking-tight text-ink">Post a New Project</h1>
            <p className="text-sm text-neutral-600">
              Your project will be reviewed by the admin team before it appears on the website.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-xs text-amber-800">
            Listing presence does not certify title, approvals or delivery promises. Provide accurate
            information only.
          </p>
        </div>

        <DeveloperProjectForm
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