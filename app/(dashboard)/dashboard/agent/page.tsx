"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faSpinner,
  faClock,
  faCircleCheck,
  faCircleXmark,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons";

interface Property {
  _id: string;
  title: string;
  price: number;
  status: string;
  images: string[];
  rejectionReason?: string;
}

export default function AgentDashboardPage() {
  const [myListings, setMyListings] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchMyListings() {
      try {
        // Fetching approved properties for this agent (for MVP, we fetch all approved)
        const res = await fetch("/api/properties"); 
        const data = await res.json();
        if (data.success) {
          setMyListings(data.data.properties);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMyListings();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">Agent Dashboard</h1>
            <p className="mt-1 text-sm text-neutral-500">Manage your listings and performance.</p>
          </div>
          <Link
            href="/dashboard/listings/new"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
            Post New Listing
          </Link>
        </div>

        {/* Real Listings Table */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-bold text-ink">My Active Listings</h2>
          
          {isLoading ? (
            <div className="flex h-32 items-center justify-center">
              <FontAwesomeIcon icon={faSpinner} className="h-6 w-6 animate-spin text-brand-500" />
            </div>
          ) : myListings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-neutral-500">You haven't posted any listings yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-100 text-xs font-bold uppercase tracking-wider text-neutral-400">
                  <tr>
                    <th className="pb-3">Property</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {myListings.map((p) => (
                    <tr key={p._id} className="group transition hover:bg-neutral-50">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <img src={p.images[0]} alt="" className="h-10 w-14 rounded object-cover" />
                          <p className="font-bold text-ink">{p.title}</p>
                        </div>
                      </td>
                      <td className="py-4 font-semibold text-brand-600">PKR {p.price.toLocaleString()}</td>
                      <td className="py-4">
                        {p.status === "approved" && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase text-emerald-700">
                            <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" /> Live
                          </span>
                        )}
                        {p.status === "pending" && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-700">
                            <FontAwesomeIcon icon={faClock} className="h-3 w-3" /> Pending
                          </span>
                        )}
                        {p.status === "rejected" && (
                          <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase text-red-700">
                              <FontAwesomeIcon icon={faCircleXmark} className="h-3 w-3" /> Rejected
                            </span>
                            {p.rejectionReason && <p className="mt-1 text-xs text-red-600">Reason: {p.rejectionReason}</p>}
                          </div>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        <span className="text-xs text-neutral-400">-</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}