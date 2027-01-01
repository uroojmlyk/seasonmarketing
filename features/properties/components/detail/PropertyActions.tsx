// FILE PATH: features/properties/components/detail/PropertyActions.tsx   (REPLACE)
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function PropertyActions({ slug, title }: { slug: string; title: string }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  // Saved state sirf is browser mein (localStorage), backend nahi
  useEffect(() => {
    try {
      const list: string[] = JSON.parse(localStorage.getItem("sm_saved") || "[]");
      setSaved(list.includes(slug));
    } catch {
      /* ignore */
    }
  }, [slug]);

  const toggleSave = () => {
    setSaved((v) => {
      const nv = !v;
      try {
        const list: string[] = JSON.parse(localStorage.getItem("sm_saved") || "[]");
        const out = nv ? Array.from(new Set([...list, slug])) : list.filter((s) => s !== slug);
        localStorage.setItem("sm_saved", JSON.stringify(out));
      } catch {
        /* ignore */
      }
      return nv;
    });
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user ne cancel kiya */
    }
  };

  const btn =
    "py-1 text-[16px] font-bold text-white underline decoration-brand-500 decoration-2 underline-offset-[6px] transition-colors hover:text-brand-400";

  return (
    <div className="flex flex-wrap items-center gap-6">
      <button type="button" onClick={share} className={btn}>
        {copied ? "Link copied" : "Share"}
      </button>
      <button type="button" onClick={toggleSave} aria-pressed={saved} className={btn}>
        {saved ? "Saved" : "Save"}
      </button>
      <Link href={`/contact?category=report-scam&ref=${slug}`} className={btn}>
        Report
      </Link>
    </div>
  );
}