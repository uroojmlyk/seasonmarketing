// FILE PATH: app/(dashboard)/dashboard/agency/page.tsx   (REPLACE)
"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faSpinner,
  faBuilding,
  faUserTie,
  faClock,
  faCheckCircle,
  faPen,
  faTrashCan,
  faMagnifyingGlass,
  faUsers,
  faEnvelope, // 👈 Naya icon Lead Inbox ke liye
} from "@fortawesome/free-solid-svg-icons";

export default function AgencyDashboardPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Fetch agency inventory
  const fetchInventory = async () => {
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
    fetchInventory();
  }, []);

  // Delete handler
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing permanently?")) return;
    setActionLoading(id);
    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p._id !== id));
      } else {
        alert("Failed to delete listing.");
      }
    } catch (err) {
      alert("Delete failed");
    } finally {
      setActionLoading(null);
    }
  };

  // Stats
  const stats = useMemo(() => {
    return {
      total: properties.length,
      pending: properties.filter((p) => p.status === "pending").length,
      approved: properties.filter((p) => p.status === "approved").length,
      agents: new Set(properties.map((p) => p.ownerId?._id)).size,
    };
  }, [properties]);

  // Filtered properties
  const filteredProperties = useMemo(() => {
    if (!search) return properties;
    return properties.filter((p) => {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.ownerId?.name?.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      );
    });
  }, [properties, search]);

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Agency Portal
            </div>
            <h1 className="text-3xl font-black tracking-tight text-ink">
              Agency Dashboard
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Manage your team's inventory and track performance.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Naya Lead Inbox Button */}
            <Link
              href="/dashboard/agency/leads"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 text-sm font-bold text-ink transition hover:bg-neutral-50"
            >
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
              Lead Inbox
            </Link>

            <Link
              href="/dashboard/agency/team"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 text-sm font-bold text-ink transition hover:bg-neutral-50"
            >
              <FontAwesomeIcon icon={faUsers} className="h-4 w-4" />
              Manage Team
            </Link>
            <Link
              href="/dashboard/listings/new?returnTo=/dashboard/agency"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-600"
            >
              <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
              Post property
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <FontAwesomeIcon icon={faBuilding} className="h-4 w-4" />
            </span>
            <p className="mt-3 text-2xl font-black text-ink">{stats.total}</p>
            <p className="mt-1 text-xs font-bold uppercase text-neutral-500">
              Total Listings
            </p>
          </div>
          
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FontAwesomeIcon icon={faClock} className="h-4 w-4" />
            </span>
            <p className="mt-3 text-2xl font-black text-ink">{stats.pending}</p>
            <p className="mt-1 text-xs font-bold uppercase text-neutral-500">
              Pending Review
            </p>
          </div>
          
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FontAwesomeIcon icon={faCheckCircle} className="h-4 w-4" />
            </span>
            <p className="mt-3 text-2xl font-black text-ink">{stats.approved}</p>
            <p className="mt-1 text-xs font-bold uppercase text-neutral-500">
              Active / Live
            </p>
          </div>
          
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <FontAwesomeIcon icon={faUserTie} className="h-4 w-4" />
            </span>
            <p className="mt-3 text-2xl font-black text-ink">
              {stats.agents || 1}
            </p>
            <p className="mt-1 text-xs font-bold uppercase text-neutral-500">
              Active Agents
            </p>
          </div>
        </div>

        {/* Inventory Section */}
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="flex flex-col items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-5 py-4 sm:flex-row">
            <div>
              <h2 className="text-lg font-black text-ink">Agency Inventory</h2>
              <p className="text-xs text-neutral-500">
                All properties listed by your agents and agency.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                placeholder="Search by property or agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <FontAwesomeIcon
                icon={faSpinner}
                className="h-8 w-8 animate-spin text-brand-500"
              />
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <FontAwesomeIcon icon={faBuilding} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">
                No listings found
              </h3>
              <p className="mt-1 text-sm text-neutral-500">
                Start adding properties to build your inventory.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 text-xs font-black uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-5 py-4">Property</th>
                    <th className="px-5 py-4">Agent / Owner</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredProperties.map((p) => (
                    <tr
                      key={p._id}
                      className="group transition hover:bg-neutral-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt=""
                            className="h-12 w-16 rounded-lg object-cover"
                          />
                          <div>
                            <p className="line-clamp-1 font-bold text-ink">
                              {p.title}
                            </p>
                            <p className="text-xs text-neutral-500">
                              PKR {p.price.toLocaleString()} • {p.city}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                            <FontAwesomeIcon
                              icon={faUserTie}
                              className="h-3 w-3"
                            />
                          </span>
                          <div>
                            <p className="font-bold text-ink">
                              {p.ownerId?.name || "Unknown"}
                            </p>
                            <p className="text-[10px] font-bold uppercase text-brand-600">
                              {p.ownerId?.role}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            p.status === "approved"
                              ? "bg-green-50 text-green-700"
                              : p.status === "pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() =>
                              router.push(`/dashboard/listings/edit/${p._id}`)
                            }
                            className="flex h-8 items-center justify-center rounded-md bg-blue-50 px-3 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                          >
                            <FontAwesomeIcon
                              icon={faPen}
                              className="mr-1.5 h-3 w-3"
                            />{" "}
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(p._id)}
                            disabled={actionLoading === p._id}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {actionLoading === p._id ? (
                              <FontAwesomeIcon
                                icon={faSpinner}
                                className="h-3.5 w-3.5 animate-spin"
                              />
                            ) : (
                              <FontAwesomeIcon
                                icon={faTrashCan}
                                className="h-3.5 w-3.5"
                              />
                            )}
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