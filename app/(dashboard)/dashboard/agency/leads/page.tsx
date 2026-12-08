"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft, faSpinner, faUserTie, faEnvelope,
  faLocationDot, faCircleCheck, faClock
} from "@fortawesome/free-solid-svg-icons";

export default function AgencyLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");

      const [leadsRes, agentsRes] = await Promise.all([
        fetch("/api/agency/leads"),
        fetch("/api/agency/team")
      ]);
      
      // ✅ SAFE FETCH: Check karo ke response JSON hai ya HTML
      const leadsContentType = leadsRes.headers.get("content-type");
      if (leadsContentType && leadsContentType.includes("application/json")) {
        const leadsData = await leadsRes.json();
        if (leadsData.success) setLeads(leadsData.data.leads || []);
      } else {
        console.warn("Agency leads API returned non-JSON (probably 404 or 500).");
        setErrorMsg("Could not load leads. Please try again later.");
      }

      const agentsContentType = agentsRes.headers.get("content-type");
      if (agentsContentType && agentsContentType.includes("application/json")) {
        const agentsData = await agentsRes.json();
        if (agentsData.success) setAgents(agentsData.data.team || []);
      }
      
    } catch (err) {
      console.error(err);
      setErrorMsg("Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async (leadId: string, agentId: string) => {
    if (!agentId) return;
    setActionLoading(leadId);
    try {
      const res = await fetch("/api/agency/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, agentId }),
      });
      
      // Safe check for PATCH response too
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.success) {
          setLeads((prev) => prev.map(l => 
            l._id === leadId ? { ...l, ownerId: data.data.lead.ownerId } : l
          ));
        }
      } else {
        alert("Failed to assign: Server returned an invalid response.");
      }
    } catch (err) {
      alert("Failed to assign lead due to network error.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        
        <div className="mb-8">
          <Link href="/dashboard/agency" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink mb-2">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back to Agency Dashboard
          </Link>
          <h1 className="text-2xl font-extrabold text-ink">Lead Inbox</h1>
          <p className="mt-1 text-sm text-neutral-500">Review enquiries and assign them to your agents.</p>
        </div>

        {errorMsg && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {errorMsg}
          </div>
        )}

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
              <div key={lead._id} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm flex flex-col md:flex-row gap-6">
                
                {/* Property Info */}
                <div className="flex gap-4 md:w-1/3">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                    <img src={lead.propertyId?.images?.[0] || "/images/house-1.jpg"} alt="Property" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-ink truncate">{lead.propertyId?.title || "Property Deleted"}</h3>
                    <p className="text-xs text-neutral-500 flex items-center gap-1 mt-1">
                      <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" /> {lead.propertyId?.city || "Unknown"}
                    </p>
                    <p className="text-sm font-black text-brand-600 mt-1">
                      PKR {lead.propertyId?.price ? lead.propertyId.price.toLocaleString() : "N/A"}
                    </p>
                  </div>
                </div>

                {/* Buyer Info */}
                <div className="flex-1 border-t md:border-t-0 md:border-l border-neutral-100 pt-4 md:pt-0 md:pl-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      lead.status === "replied" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}>
                      {lead.status === "replied" ? <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> : <FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />}
                      {lead.status || "new"}
                    </span>
                    <span className="text-[10px] font-bold text-neutral-400">
                      {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "—"}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-ink">From: {lead.buyerId?.name || "Unknown"}</p>
                  <p className="text-xs text-neutral-500">{lead.buyerId?.email || "No email"} • {lead.buyerId?.phone || 'No phone'}</p>
                  <div className="mt-2 rounded-lg bg-neutral-50 p-3 text-sm italic text-neutral-700">
                    "{lead.message || "No message"}"
                  </div>
                </div>

                {/* Assign Action */}
                <div className="md:w-48 shrink-0 flex flex-col justify-center border-t md:border-t-0 md:border-l border-neutral-100 pt-4 md:pt-0 md:pl-6">
                  <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">Assigned To</label>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <FontAwesomeIcon icon={faUserTie} className="h-3 w-3" />
                    </span>
                    <span className="text-xs font-bold text-ink truncate">{lead.ownerId?.name || "Unassigned"}</span>
                  </div>
                  
                  <select
                    onChange={(e) => handleAssign(lead._id, e.target.value)}
                    disabled={actionLoading === lead._id}
                    defaultValue=""
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-brand-500"
                  >
                    <option value="" disabled>Assign to...</option>
                    {agents.map(agent => (
                      <option key={agent._id} value={agent._id}>{agent.name}</option>
                    ))}
                  </select>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}