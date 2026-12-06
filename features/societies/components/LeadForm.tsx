// FILE PATH: features/societies/components/LeadForm.tsx   (FINAL)
//
// Premium lead form: top accent, clear labels, focus states, prominent CTA.

"use client";

import { FormEvent, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faSpinner,
  faHeadset,
} from "@fortawesome/free-solid-svg-icons";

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
    website: "", // honeypot
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) return setError("Please enter your name.");
    if (form.phone.replace(/\D/g, "").length < 10)
      return setError("Please enter a valid phone number.");

    setLoading(true);
    try {
      const res = await fetch("/api/society-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          societySlug,
          sourcePath:
            typeof window !== "undefined" ? window.location.pathname : "",
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success)
        throw new Error(
          data?.error ?? "Could not send your request. Please try again."
        );
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send your request."
      );
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white text-center shadow-sm">
        <span className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
        <div className="flex flex-col items-center justify-center p-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
            <FontAwesomeIcon
              icon={faCircleCheck}
              className="h-7 w-7 text-emerald-600"
            />
          </span>
          <h3 className="mt-4 text-xl font-black text-ink">Request received</h3>
          <p className="mt-1.5 text-sm font-medium text-neutral-600">
            Our team will contact you about <strong>{societyName}</strong>{" "}
            shortly.
          </p>
          <p className="mt-4 text-xs font-semibold text-neutral-500">
            Need urgent help? WhatsApp us — link in the footer.
          </p>
        </div>
      </div>
    );
  }

  const field =
    "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-ink outline-none transition placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";
  const label = "mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-neutral-600";

  return (
    <form
      onSubmit={submit}
      noValidate
      className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
    >
      {/* Top accent bar */}
      <span className="absolute inset-x-0 top-0 h-1 bg-brand-500" aria-hidden="true" />

      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <FontAwesomeIcon icon={faHeadset} className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-black leading-tight text-ink">
              Request a callback
            </h3>
            <p className="mt-0.5 text-[13px] font-medium text-neutral-600">
              Get the latest prices, plans and availability for{" "}
              <strong className="text-ink">{societyName}</strong>.
            </p>
          </div>
        </div>

        {/* Fields */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="lead-name">
              Name
            </label>
            <input
              id="lead-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={field}
              autoComplete="name"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className={label} htmlFor="lead-phone">
              Phone / WhatsApp
            </label>
            <input
              id="lead-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className={field}
              autoComplete="tel"
              placeholder="03XX XXXXXXX"
            />
          </div>
          <div>
            <label className={label} htmlFor="lead-city">
              City / Country
            </label>
            <input
              id="lead-city"
              value={form.cityCountry}
              onChange={(e) => set("cityCountry", e.target.value)}
              className={field}
              placeholder="e.g. Lahore or Dubai"
            />
          </div>
          <div>
            <label className={label} htmlFor="lead-block">
              Block
            </label>
            <select
              id="lead-block"
              value={form.block}
              onChange={(e) => set("block", e.target.value)}
              className={field}
            >
              <option value="">Not sure yet</option>
              {blocks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="lead-size">
              Plot size
            </label>
            <input
              id="lead-size"
              value={form.plotSize}
              onChange={(e) => set("plotSize", e.target.value)}
              className={field}
              placeholder="e.g. 5 Marla"
            />
          </div>
          <div>
            <label className={label} htmlFor="lead-pay">
              Payment type
            </label>
            <select
              id="lead-pay"
              value={form.paymentType}
              onChange={(e) => set("paymentType", e.target.value)}
              className={field}
            >
              {PAYMENT_TYPES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Buyer type */}
        <fieldset className="mt-3">
          <legend className={label}>I am buying from</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { v: "local", t: "Pakistan" },
              { v: "overseas", t: "Overseas" },
            ].map((o) => (
              <label
                key={o.v}
                className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-bold transition ${
                  form.buyerType === o.v
                    ? "border-brand-500 bg-brand-500 text-white shadow-sm"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                }`}
              >
                <input
                  type="radio"
                  name="buyerType"
                  value={o.v}
                  checked={form.buyerType === o.v}
                  onChange={() => set("buyerType", o.v)}
                  className="sr-only"
                />
                {o.t}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Message */}
        <div className="mt-3">
          <label className={label} htmlFor="lead-msg">
            Message <span className="font-medium normal-case text-neutral-400">(optional)</span>
          </label>
          <textarea
            id="lead-msg"
            rows={2}
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
            className={field}
            placeholder="Any specific requirement?"
          />
        </div>

        {/* Honeypot */}
        <div
          className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
          aria-hidden="true"
        >
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => set("website", e.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600 disabled:opacity-60"
        >
          {loading && (
            <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
          )}
          {loading ? "Sending…" : "Request callback"}
        </button>

        <p className="mt-2.5 text-center text-[11px] font-medium text-neutral-500">
          We&apos;ll reply within 1 working day. No spam.
        </p>
      </div>
    </form>
  );
}