"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSpinner, faEnvelope, faLocationDot, faCircleCheck, faClock } from "@fortawesome/free-solid-svg-icons";

export default function AgentLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      const res = await fetch("/api/agent/leads");
      const data = await res.json();
      if (data.success) setLeads(data.data.leads);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const markAsReplied = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch("/api/agent/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: id, status: "replied" }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => l._id === id ? { ...l, status: "replied" } : l));
      }
    } catch (err) {
      alert("Failed to update");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        
        <div className="mb-8">
          <Link href="/dashboard/agent" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink mb-2">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-extrabold text-ink">Lead Inbox</h1>
          <p className="mt-1 text-sm text-neutral-500">Review and respond to enquiries from buyers.</p>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white py-24 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
              <FontAwesomeIcon icon={faEnvelope} className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">No leads yet</h3>
            <p className="mt-1 text-sm text-neutral-500">When buyers enquire about your listings, they will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {leads.map((lead) => (
              <div key={lead._id} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 shadow-sm flex flex-col md:flex-row gap-4">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                  <img src={lead.propertyId?.images?.[0]} alt="Property" className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-ink truncate">{lead.propertyId?.title || "Property Deleted"}</h3>
                      <p className="text-xs text-neutral-500 flex items-center gap-1 mt-1">
                        <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" /> {lead.propertyId?.city}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      lead.status === "replied" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}>
                      {lead.status === "replied" ? <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> : <FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />}
                      {lead.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-ink">From: {lead.buyerId?.name}</p>
                  <p className="text-xs text-neutral-500">{lead.buyerId?.email} • {lead.buyerId?.phone || 'No phone'}</p>
                  <div className="mt-2 rounded-lg bg-neutral-50 p-3 text-sm italic text-neutral-700">
                    "{lead.message}"
                  </div>
                  
                  {lead.status !== "replied" && (
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => markAsReplied(lead._id)}
                        disabled={actionLoading === lead._id}
                        className="flex items-center gap-1.5 rounded-md bg-brand-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
                      >
                        {actionLoading === lead._id ? <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" /> : <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" />}
                        Mark as Replied
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}