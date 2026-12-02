// FILE PATH: features/societies/components/LeadForm.tsx   (NEW)
"use client";

import { FormEvent, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faSpinner } from "@fortawesome/free-solid-svg-icons";

const PAYMENT_TYPES = ["Installments", "Lump sum", "Not sure yet"];

export function LeadForm({
  societySlug,
  societyName,
  blocks,
}: {
  societySlug: string;
  societyName: string;
  blocks: string[];
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    cityCountry: "",
    block: "",
    plotSize: "",
    paymentType: PAYMENT_TYPES[0],
    buyerType: "local",
    message: "",
    website: "", // honeypot: insaan ise khali chhorta hai
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) return setError("Please enter your name.");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Please enter a valid phone number.");

    setLoading(true);
    try {
      const res = await fetch("/api/society-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          societySlug,
          sourcePath: typeof window !== "undefined" ? window.location.pathname : "",
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.error ?? "Could not send your request. Please try again.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your request.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-8 text-center text-ink">
        <FontAwesomeIcon icon={faCircleCheck} className="h-10 w-10 text-emerald-500" />
        <h3 className="mt-4 text-xl font-black">Request received</h3>
        <p className="mt-2 text-sm text-neutral-600">
          Our team will contact you about {societyName} shortly.
        </p>
      </div>
    );
  }

  const field =
    "w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";
  const label = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-500";

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl bg-white p-6 text-ink sm:p-7">
      <h3 className="text-xl font-black">Request a callback</h3>
      <p className="mt-1 text-sm text-neutral-500">For {societyName}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="lead-name">Name</label>
          <input id="lead-name" value={form.name} onChange={(e) => set("name", e.target.value)} className={field} autoComplete="name" />
        </div>
        <div>
          <label className={label} htmlFor="lead-phone">Phone / WhatsApp</label>
          <input id="lead-phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={field} autoComplete="tel" />
        </div>
        <div>
          <label className={label} htmlFor="lead-city">City / country</label>
          <input id="lead-city" value={form.cityCountry} onChange={(e) => set("cityCountry", e.target.value)} className={field} placeholder="e.g. Lahore or Dubai" />
        </div>
        <div>
          <label className={label} htmlFor="lead-block">Block</label>
          <select id="lead-block" value={form.block} onChange={(e) => set("block", e.target.value)} className={field}>
            <option value="">Not sure yet</option>
            {blocks.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="lead-size">Plot size</label>
          <input id="lead-size" value={form.plotSize} onChange={(e) => set("plotSize", e.target.value)} className={field} placeholder="e.g. 5 Marla" />
        </div>
        <div>
          <label className={label} htmlFor="lead-pay">Payment type</label>
          <select id="lead-pay" value={form.paymentType} onChange={(e) => set("paymentType", e.target.value)} className={field}>
            {PAYMENT_TYPES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className={label}>I am buying from</legend>
        <div className="flex gap-3">
          {[
            { v: "local", t: "Pakistan" },
            { v: "overseas", t: "Overseas" },
          ].map((o) => (
            <label
              key={o.v}
              className={`flex-1 cursor-pointer rounded-lg border px-4 py-2.5 text-center text-sm font-bold transition ${
                form.buyerType === o.v ? "border-ink bg-ink text-white" : "border-neutral-200 text-neutral-600 hover:border-neutral-400"
              }`}
            >
              <input type="radio" name="buyerType" value={o.v} checked={form.buyerType === o.v} onChange={() => set("buyerType", o.v)} className="sr-only" />
              {o.t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4">
        <label className={label} htmlFor="lead-msg">Message (optional)</label>
        <textarea id="lead-msg" rows={3} value={form.message} onChange={(e) => set("message", e.target.value)} className={field} />
      </div>

      {/* honeypot */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
        </label>
      </div>

      {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {loading && <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />}
        Send request
      </button>
    </form>
  );
}