"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus, faSpinner, faClock, faCircleCheck, faCircleXmark,
  faTrashCan, faPen
} from "@fortawesome/free-solid-svg-icons";

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [myListings, setMyListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchMyListings = async () => {
    try {
      const res = await fetch("/api/properties"); 
      const data = await res.json();
      if (data.success) setMyListings(data.data.properties);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    setActionLoading(id);
    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) setMyListings((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert("Failed to delete");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">Owner Dashboard</h1>
            <p className="mt-1 text-sm text-neutral-500">Manage your listings.</p>
          </div>
          <Link href="/dashboard/listings/new" className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600">
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4" /> Post New
          </Link>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-bold text-ink">My Listings</h2>
          
          {isLoading ? (
            <div className="flex h-32 items-center justify-center"><FontAwesomeIcon icon={faSpinner} className="h-6 w-6 animate-spin text-brand-500" /></div>
          ) : myListings.length === 0 ? (
            <div className="text-center py-8"><p className="text-sm text-neutral-500">No listings yet.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-100 text-xs font-bold uppercase tracking-wider text-neutral-400">
                  <tr>
                    <th className="pb-3">Property</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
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
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                          p.status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => router.push(`/dashboard/listings/edit/${p._id}`)} className="flex h-8 items-center justify-center rounded-md bg-blue-50 px-3 text-xs font-bold text-blue-700 transition hover:bg-blue-100">
                            <FontAwesomeIcon icon={faPen} className="mr-1.5 h-3 w-3" /> Edit
                          </button>
                          <button onClick={() => handleDelete(p._id)} disabled={actionLoading === p._id} className="flex h-8 w-8 items-center justify-center rounded-md text-red-600 hover:bg-red-50">
                             {actionLoading === p._id ? <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> : <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />}
                          </button>
                        </div>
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