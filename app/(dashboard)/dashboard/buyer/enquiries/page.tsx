"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSpinner, faEnvelope, faCircleCheck, faClock } from "@fortawesome/free-solid-svg-icons";

export default function BuyerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEnquiries() {
      try {
        const res = await fetch("/api/enquiries");
        const data = await res.json();
        if (data.success) setEnquiries(data.data.enquiries);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEnquiries();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        
        <div className="mb-8">
          <Link href="/dashboard/buyer" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back to Dashboard
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-ink">My Enquiries</h1>
          <p className="mt-1 text-sm text-neutral-500">Track your messages with property owners and agents.</p>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : enquiries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white py-24 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
              <FontAwesomeIcon icon={faEnvelope} className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">No enquiries yet</h3>
            <p className="mt-1 max-w-sm text-sm text-neutral-500">
              When you send a message to a property owner, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div key={enq._id} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                    <img src={enq.propertyId?.images?.[0]} alt="Property" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-ink truncate">{enq.propertyId?.title || "Property Deleted"}</h3>
                        <p className="text-xs text-neutral-500">{enq.propertyId?.location}, {enq.propertyId?.city}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        enq.status === "replied" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}>
                        {enq.status === "replied" ? <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> : <FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />}
                        {enq.status}
                      </span>
                    </div>
                    <div className="mt-3 rounded-lg border border-neutral-100 bg-neutral-50 p-3">
                      <p className="text-xs font-semibold text-neutral-600">Your message:</p>
                      <p className="mt-1 text-sm italic text-neutral-800">"{enq.message}"</p>
                    </div>
                    <p className="mt-2 text-[11px] text-neutral-400">
                      Sent to: {enq.ownerId?.name || "Unknown"} ({enq.ownerId?.role}) • {new Date(enq.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}