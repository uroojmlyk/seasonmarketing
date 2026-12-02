"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faXmark,
  faSpinner,
  faBed,
  faBath,
  faRulerCombined,
  faLocationDot,
} from "@fortawesome/free-solid-svg-icons";

export default function ComparePage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchComparison = async () => {
    try {
      const res = await fetch("/api/compare");
      const data = await res.json();
      if (data.success) setProperties(data.data.properties);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComparison();
  }, []);

  const removeProperty = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: id }),
      });
      if (res.ok) setProperties((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert("Failed to remove");
    } finally {
      setActionLoading(null);
    }
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-neutral-50"><FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" /></div>;
  }

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link href="/dashboard/buyer" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back to Saved Properties
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-ink">Compare Properties</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Compare up to 4 properties side-by-side to make the right decision.
          </p>
        </div>

        {properties.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white py-24 text-center">
            <h3 className="text-lg font-bold text-ink">No properties to compare</h3>
            <p className="mt-1 text-sm text-neutral-500">
              Go to the properties page and click the compare icon on any property.
            </p>
            <Link href="/properties" className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
              Browse Properties
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto pb-4">
            <table className="w-full min-w-[800px] table-fixed border-collapse">
              <thead>
                <tr>
                  <th className="w-48 p-4 text-left align-bottom text-sm font-bold text-ink">Property</th>
                  {properties.map((p) => (
                    <th key={p._id} className="w-1/4 p-4 align-top">
                      <div className="relative">
                        <button
                          onClick={() => removeProperty(p._id)}
                          disabled={actionLoading === p._id}
                          className="absolute -right-2 -top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-100 text-red-600 shadow-sm transition hover:bg-red-200 disabled:opacity-50"
                        >
                          {actionLoading === p._id ? <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" /> : <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />}
                        </button>
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-200">
                          <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" />
                        </div>
                        <h3 className="mt-3 line-clamp-2 text-sm font-bold text-ink">{p.title}</h3>
                        <p className="mt-1 text-sm font-black text-brand-600">PKR {p.price.toLocaleString()}</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
                {/* Location */}
                <tr className="hover:bg-neutral-50">
                  <td className="p-4 text-sm font-bold text-neutral-500">Location</td>
                  {properties.map((p) => (
                    <td key={p._id} className="p-4 text-sm font-semibold text-ink">
                      {p.location}, {p.city}
                    </td>
                  ))}
                </tr>
                {/* Type */}
                <tr className="hover:bg-neutral-50">
                  <td className="p-4 text-sm font-bold text-neutral-500">Type</td>
                  {properties.map((p) => (
                    <td key={p._id} className="p-4 text-sm font-semibold text-ink capitalize">{p.purpose} • {p.type}</td>
                  ))}
                </tr>
                {/* Area */}
                <tr className="hover:bg-neutral-50">
                  <td className="p-4 text-sm font-bold text-neutral-500">Area</td>
                  {properties.map((p) => (
                    <td key={p._id} className="p-4 text-sm font-semibold text-ink">{p.area || "—"}</td>
                  ))}
                </tr>
                {/* Beds */}
                <tr className="hover:bg-neutral-50">
                  <td className="p-4 text-sm font-bold text-neutral-500">Bedrooms</td>
                  {properties.map((p) => (
                    <td key={p._id} className="p-4 text-sm font-semibold text-ink">{p.beds || "—"}</td>
                  ))}
                </tr>
                {/* Baths */}
                <tr className="hover:bg-neutral-50">
                  <td className="p-4 text-sm font-bold text-neutral-500">Bathrooms</td>
                  {properties.map((p) => (
                    <td key={p._id} className="p-4 text-sm font-semibold text-ink">{p.baths || "—"}</td>
                  ))}
                </tr>
                {/* Action */}
                <tr>
                  <td className="p-4"></td>
                  {properties.map((p) => (
                    <td key={p._id} className="p-4">
                      <Link href={`/properties/${p._id}`} className="flex w-full items-center justify-center rounded-lg bg-neutral-100 py-2 text-xs font-bold text-ink transition hover:bg-ink hover:text-white">
                        View Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}