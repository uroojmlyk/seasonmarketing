// FILE PATH: app/(dashboard)/dashboard/buyer/page.tsx   (REPLACE)
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MemberSummary from "@/features/dashboard/components/MemberSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeart, faSpinner, faLocationDot, faSearch, faCodeCompare, faEnvelope, faPlus
} from "@fortawesome/free-solid-svg-icons";

export default function BuyerDashboardPage() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [compareCount, setCompareCount] = useState(0);

  const fetchData = async () => {
    try {
      const [favRes, compRes] = await Promise.all([
        fetch("/api/favorites"),
        fetch("/api/compare")
      ]);
      const favData = await favRes.json();
      if (favData.success) setFavorites(favData.data.favorites);

      const compData = await compRes.json();
      if (compData.success) setCompareCount(compData.data.properties.length);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRemove = async (propertyId: string) => {
    setActionLoading(propertyId);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId }),
      });
      if (res.ok) setFavorites((prev) => prev.filter((f) => f.propertyId._id !== propertyId));
    } catch (err) {
      alert("Failed to remove property");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">Investor dashboard</h1>
            <p className="mt-1 text-sm text-neutral-500">Saved properties, enquiries and your own listings.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/buyer/enquiries" className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-neutral-50">
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" /> My Enquiries
            </Link>
            <Link href="/dashboard/buyer/compare" className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-neutral-50">
              <FontAwesomeIcon icon={faCodeCompare} className="h-4 w-4" /> Compare ({compareCount})
            </Link>
            <Link href="/properties" className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-neutral-50">
              <FontAwesomeIcon icon={faSearch} className="h-4 w-4" /> Browse
            </Link>
            <Link href="/dashboard/listings/new?returnTo=/dashboard/buyer" className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600">
              <FontAwesomeIcon icon={faPlus} className="h-4 w-4" /> Post property
            </Link>
          </div>
        </div>

        <div className="mb-8 empty:hidden">
          <MemberSummary />
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center"><FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" /></div>
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white py-24 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400"><FontAwesomeIcon icon={faHeart} className="h-6 w-6" /></span>
            <h3 className="mt-4 text-lg font-bold text-ink">No saved properties yet</h3>
            <p className="mt-1 max-w-sm text-sm text-neutral-500">Click the heart icon on any property to save it here.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map((fav) => {
              const p = fav.propertyId;
              return (
                <div key={fav._id} className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
                  <div className="relative aspect-[4/3] bg-neutral-200 overflow-hidden">
                    <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                    <button onClick={() => handleRemove(p._id)} disabled={actionLoading === p._id} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-500 shadow-sm backdrop-blur transition hover:bg-red-50 disabled:opacity-50">
                      {actionLoading === p._id ? <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" /> : <FontAwesomeIcon icon={faHeart} className="h-4 w-4 fill-current" />}
                    </button>
                    <div className="absolute bottom-3 left-3 right-3 text-white"><p className="text-lg font-black text-white">{p.price ? `PKR ${(p.price / 10000000).toFixed(2)} Cr` : "—"}</p></div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-1 text-base font-bold text-ink group-hover:text-brand-600">{p.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                      <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-neutral-400" />{p.location}, {p.city}
                    </p>
                    <div className="mt-3 flex gap-3 text-xs font-semibold text-neutral-600 border-t border-neutral-100 pt-3">
                      <span>{p.area}</span>
                      {p.beds && <span>• {p.beds} Beds</span>}
                    </div>
                    <Link href={`/properties/${p._id}`} className="mt-4 flex items-center justify-center rounded-lg bg-neutral-100 py-2 text-xs font-bold text-ink transition hover:bg-ink hover:text-white">
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}