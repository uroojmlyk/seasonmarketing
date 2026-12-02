"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faXmark,
  faSpinner,
  faArrowLeft,
  faTrashCan,
  faPen,
  faClock,
  faCheckCircle,
  faCircleXmark,
  faBuilding,
  faLocationDot,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";

export default function AdminListingsPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  
  // Filters
  const [activeTab, setActiveTab] = useState("pending");
  const [search, setSearch] = useState("");

  // Fetch ALL properties
  const fetchProperties = async () => {
    try {
      const res = await fetch("/api/properties?status=all");
      const data = await res.json();
      if (data.success) {
        setProperties(data.data.properties);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Approve/Reject handler
  const handleAction = async (id: string, action: "approved" | "rejected") => {
    if (action === "rejected") {
      const reason = prompt("Enter reason for rejection:");
      if (!reason) return; 
      
      setActionLoading(id);
      try {
        await fetch(`/api/properties/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: action, rejectionReason: reason }),
        });
        setProperties((prev) => prev.map(p => p._id === id ? { ...p, status: action, rejectionReason: reason } : p));
      } catch (err) {
        alert("Action failed.");
      } finally {
        setActionLoading(null);
      }
      return;
    }

    setActionLoading(id);
    try {
      await fetch(`/api/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: action }),
      });
      setProperties((prev) => prev.map(p => p._id === id ? { ...p, status: action } : p));
    } catch (err) {
      alert("Action failed.");
    } finally {
      setActionLoading(null);
    }
  };

  // Delete handler
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing permanently?")) return;
    setActionLoading(id);
    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) setProperties((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert("Delete failed");
    } finally {
      setActionLoading(null);
    }
  };

  // Stats Calculation
  const stats = useMemo(() => {
    return {
      total: properties.length,
      pending: properties.filter(p => p.status === "pending").length,
      approved: properties.filter(p => p.status === "approved").length,
      rejected: properties.filter(p => p.status === "rejected").length,
    };
  }, [properties]);

  // Filtered Listings
  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      if (activeTab !== "all" && p.status !== activeTab) return false;
      if (search) {
        const q = search.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchCity = p.city.toLowerCase().includes(q);
        const matchOwner = p.ownerId?.name?.toLowerCase().includes(q);
        if (!matchTitle && !matchCity && !matchOwner) return false;
      }
      return true;
    });
  }, [properties, activeTab, search]);

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link href="/dashboard/admin" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back to Admin
          </Link>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-ink">Listing Management</h1>
          <p className="mt-1 text-sm text-neutral-600">Review, approve, reject, or edit any property on the platform.</p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Top Stats Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 mb-8">
           <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
             <div className="flex items-center gap-2 text-neutral-500 mb-1">
               <FontAwesomeIcon icon={faBuilding} className="h-3.5 w-3.5" />
               <span className="text-xs font-bold uppercase">Total</span>
             </div>
             <p className="text-2xl font-black text-ink">{stats.total}</p>
           </div>
           <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
             <div className="flex items-center gap-2 text-amber-600 mb-1">
               <FontAwesomeIcon icon={faClock} className="h-3.5 w-3.5" />
               <span className="text-xs font-bold uppercase">Pending</span>
             </div>
             <p className="text-2xl font-black text-amber-900">{stats.pending}</p>
           </div>
           <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
             <div className="flex items-center gap-2 text-emerald-600 mb-1">
               <FontAwesomeIcon icon={faCheckCircle} className="h-3.5 w-3.5" />
               <span className="text-xs font-bold uppercase">Approved</span>
             </div>
             <p className="text-2xl font-black text-emerald-900">{stats.approved}</p>
           </div>
           <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
             <div className="flex items-center gap-2 text-red-600 mb-1">
               <FontAwesomeIcon icon={faCircleXmark} className="h-3.5 w-3.5" />
               <span className="text-xs font-bold uppercase">Rejected</span>
             </div>
             <p className="text-2xl font-black text-red-900">{stats.rejected}</p>
           </div>
        </div>

        {/* Filters Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center">
          <div className="flex gap-1 overflow-x-auto p-1">
            {["all", "pending", "approved", "rejected"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold capitalize transition ${
                  activeTab === tab ? "bg-ink text-white shadow-md" : "text-neutral-500 hover:bg-neutral-100 hover:text-ink"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64 px-2 pb-2 sm:pb-0">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-5" />
            <input
              type="text"
              placeholder="Search listings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Listings Grid */}
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white py-20">
            <FontAwesomeIcon icon={faBuilding} className="h-10 w-10 text-neutral-300" />
            <h2 className="mt-4 text-lg font-bold text-ink">No Listings Found</h2>
            <p className="mt-1 text-sm text-neutral-500">There are no {activeTab !== 'all' ? activeTab : ''} properties to show.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProperties.map((p) => (
              <div key={p._id} className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
                {/* Image */}
                <div className="relative aspect-[4/3] bg-neutral-200 overflow-hidden">
                  <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className={`absolute left-3 top-3 rounded-sm px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white ${
                    p.status === 'approved' ? 'bg-emerald-500' : p.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                  }`}>
                    {p.status}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                     <p className="text-lg font-black text-white">{p.price ? `PKR ${(p.price / 10000000).toFixed(2)} Cr` : "—"}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-1 text-base font-bold text-ink group-hover:text-brand-600">{p.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                    <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-neutral-400" />
                    {p.location}, {p.city}
                  </p>
                  
                  <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
                    <span className="text-[11px] font-bold uppercase text-neutral-500">
                      By {p.ownerId?.name || "Unknown"}
                    </span>
                    <span className="text-[10px] font-black uppercase text-brand-600">
                      {p.ownerId?.role === 'super_admin' ? "Admin" : p.ownerId?.role?.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {p.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleAction(p._id, "approved")}
                          disabled={actionLoading === p._id}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                        >
                          {actionLoading === p._id ? <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" /> : <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />}
                          Approve
                        </button>
                        <button
                          onClick={() => handleAction(p._id, "rejected")}
                          disabled={actionLoading === p._id}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <FontAwesomeIcon icon={faXmark} className="h-3 w-3" /> Reject
                        </button>
                      </>
                    )}
                    
                    <button
                      onClick={() => router.push(`/dashboard/listings/edit/${p._id}`)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-100 py-1.5 text-[11px] font-bold text-neutral-700 transition hover:bg-neutral-200"
                    >
                      <FontAwesomeIcon icon={faPen} className="h-3 w-3" /> Edit
                    </button>
                    
                    <button
                      onClick={() => handleDelete(p._id)}
                      disabled={actionLoading === p._id}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      title="Delete"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}