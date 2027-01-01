// FILE PATH: app/(public)/contact/page.tsx   (REPLACE)
// Contact page.
// - Baayen kaala hissa (laptop par saath khara rehta hai): abhi daftar khula hai ya band, aur 3 bare raaste.
// - Daayen: form (bilkul wahi: topic, naam, phone, message, WhatsApp / email). Koi backend nahi chahiye.
// - Neeche: poori chaurai ka Google naqsha, us par daftar ka pata.
// - ?category=report-scam jaise link se topic pehle se chuna hota hai (Help page ka link yahi deta hai).
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";

type Category = "general" | "listing-issue" | "report-scam" | "billing" | "agent-verification" | "account" | "complaint";

const CATEGORIES: { key: Category; label: string; text: string }[] = [
  { key: "general", label: "General question", text: "How the website works, or anything else." },
  { key: "listing-issue", label: "Listing problem", text: "A listing is wrong, old or posted twice." },
  { key: "report-scam", label: "Report a scam", text: "Fake listing, fake agent or a fraud attempt." },
  { key: "billing", label: "Payment or invoice", text: "Promotion, invoice or refund question." },
  { key: "agent-verification", label: "Agent ID check", text: "Questions about ID check badges or papers." },
  { key: "account", label: "Account and privacy", text: "Sign in problems, your data, or deleting your account." },
  { key: "complaint", label: "Formal complaint", text: "Not happy with how something was handled." },
];

const phoneShown = SITE.phone.replace(/^\+92(\d{3})(\d{7})$/, "+92 $1 $2");
/** Pakistan ke waqt se: Somvar se Sanichar, 9 se 6 (SITE.supportHours). Waqt badlo to yahan bhi badlo */
function openNow() {
  const pk = new Date(Date.now() + 5 * 3600_000);
  const day = pk.getUTCDay();
  const h = pk.getUTCHours();
  if (day !== 0 && h >= 9 && h < 18) return { open: true, text: "We are open now, until 6:00 PM" };
  const tomorrow = (day + (h >= 18 || day === 0 ? 1 : 0)) % 7;
  return { open: false, text: tomorrow === day ? "We are closed now. We open at 9:00 AM" : day === 6 ? "We are closed now. We open on Monday, 9:00 AM" : "We are closed now. We open tomorrow, 9:00 AM" };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const [category, setCategory] = useState<Category>("general");
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<"" | "whatsapp" | "email">("");

  // Link se aaya topic (?category=report-scam)
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    if (c && CATEGORIES.some((x) => x.key === c)) setCategory(c as Category);
  }, []);

  // Khula / band: sirf browser me (server ka waqt alag ho sakta hai)
  const [hours, setHours] = useState<ReturnType<typeof openNow> | null>(null);
  useEffect(() => setHours(openNow()), []);

  const update = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please write your name.";
    if (form.phone.trim() && form.phone.replace(/\D/g, "").length < 10) e.phone = "Please write a full mobile number, like 0300 1234567.";
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) e.email = "Please write a correct email, or leave it empty.";
    if (form.message.trim().length < 10) e.message = "Please tell us a little more (at least 10 letters).";
    return e;
  };

  const text = () => {
    const c = CATEGORIES.find((x) => x.key === category)!;
    const head = [`Topic: ${c.label}`, `Name: ${form.name.trim()}`, form.phone.trim() && `Phone: ${form.phone.trim()}`, form.email.trim() && `Email: ${form.email.trim()}`].filter(Boolean);
    return `${head.join("\n")}\n\n${form.message.trim()}`;
  };

  const send = (how: "whatsapp" | "email") => (ev?: FormEvent) => {
    ev?.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const c = CATEGORIES.find((x) => x.key === category)!;
    if (how === "whatsapp") window.open(whatsappLink(`Hi Season Marketing,\n${text()}`), "_blank", "noopener,noreferrer");
    else window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${c.label}: ${form.name.trim()}`)}&body=${encodeURIComponent(text())}`;
    setSent(how);
  };

  const topic = CATEGORIES.find((c) => c.key === category)!;
  const field = (bad?: string) =>
    `block w-full border-0 border-b-2 bg-transparent px-0 text-[19px] font-medium text-ink outline-none transition-colors placeholder:font-normal placeholder:text-neutral-500 ${bad ? "border-red-600" : "border-neutral-300 hover:border-neutral-500 focus:border-brand-500"}`;
  const label = "block text-[16px] font-bold text-ink";
  const err = "mt-2 block text-[15px] font-semibold text-red-700";

  return (
    <div className="bg-[#f1f0ee]">
      <div className="lg:grid lg:grid-cols-2">
        {/* ---------- Baayen: seedha raabta ---------- */}
        <div className="bg-ink text-white">
          <div className="relative isolate flex flex-col justify-between gap-7 px-4 pb-8 pt-[94px] sm:px-6 lg:!sticky lg:top-0 lg:min-h-[calc(100svh/var(--z))] lg:pb-14 lg:pl-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pr-14 lg:pt-[130px]">
            <div aria-hidden="true" className="absolute inset-0 -z-20">
              <Image src="/images/office-desk.jpg" alt="" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover object-[50%_40%]" />
            </div>
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,13,0.82),rgba(8,9,13,0.72)_50%,rgba(8,9,13,0.9))]" />
            <div>
              <h1 className="font-wide text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[3.25rem]">Talk to a real person</h1>
              <p className="mt-2.5 min-h-7 text-[16px] font-semibold text-white/95 lg:text-[18px]" aria-live="polite">
                {hours && (
                  <>
                    <span aria-hidden="true" className={`mr-3 inline-block h-3 w-3 rounded-full ${hours.open ? "bg-[#35c46a]" : "bg-brand-500"}`} />
                    {hours.text}
                  </>
                )}
              </p>
            </div>
            <ul>
              {[
                { label: "Message us", value: "WhatsApp", href: whatsappLink("Hi Season Marketing, I have a question."), ext: true },
                { label: "Call us", value: phoneShown, href: SITE.phoneHref },
                { label: "Write to us", value: SITE.email, href: `mailto:${SITE.email}`, small: true },
              ].map((c) => (
                <li key={c.label} className="border-t border-white/25">
                  <a href={c.href} {...(c.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group block py-3.5 lg:py-5">
                    <span className="block text-[15px] text-white/85">{c.label}</span>
                    <span className={`mt-1 block font-wide leading-tight transition-colors group-hover:text-brand-500 ${c.small ? "break-words text-[1.125rem] sm:text-[1.375rem]" : "text-[1.375rem] lg:text-[1.75rem]"}`}>{c.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---------- Daayen: form ---------- */}
        <div className="px-4 py-9 sm:px-6 lg:pb-16 lg:pt-[130px] lg:pl-14 lg:pr-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))]">
        <form onSubmit={send("whatsapp")} noValidate className="scroll-mt-28">
          <h2 className="font-wide text-[1.5rem] leading-[1.15] text-ink sm:text-[1.875rem]">Or write to us here</h2>

          <div role="radiogroup" aria-label="What is it about?" className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={category === c.key}
                onClick={() => setCategory(c.key)}
                className={`h-11 rounded-lg px-3.5 text-[15px] font-bold sm:h-12 sm:px-5 sm:text-[16px] transition-colors ${category === c.key ? "bg-brand-500 text-white" : "bg-white text-ink ring-1 ring-inset ring-neutral-300 hover:ring-brand-500"}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[16px] text-neutral-700" aria-live="polite">
            {topic.text}
          </p>

          <div className="mt-10 grid gap-9 sm:grid-cols-2">
            <label className={`${label} sm:col-span-2`}>
              Your name
              <input value={form.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" placeholder="Ahmed Raza" aria-invalid={!!errors.name} className={`${field(errors.name)} h-13`} />
              {errors.name && <span className={err}>{errors.name}</span>}
            </label>
            <label className={label}>
              Mobile number <span className="font-medium text-neutral-600">(if you like)</span>
              <input value={form.phone} onChange={(e) => update("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0300 1234567" aria-invalid={!!errors.phone} className={`${field(errors.phone)} h-13`} />
              {errors.phone && <span className={err}>{errors.phone}</span>}
            </label>
            <label className={label}>
              Email <span className="font-medium text-neutral-600">(if you like)</span>
              <input value={form.email} onChange={(e) => update("email", e.target.value)} inputMode="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} className={`${field(errors.email)} h-13`} />
              {errors.email && <span className={err}>{errors.email}</span>}
            </label>
            <label className={`${label} sm:col-span-2`}>
              Your message
              <textarea
                value={form.message}
                onChange={(e) => update("message", e.target.value.slice(0, 1000))}
                rows={4}
                placeholder="If it is about a listing, paste its link here."
                aria-invalid={!!errors.message}
                className={`${field(errors.message)} resize-y py-3 leading-relaxed`}
              />
              {errors.message && <span className={err}>{errors.message}</span>}
            </label>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="h-14 rounded-lg bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-ink">
              Send on WhatsApp
            </button>
            <button type="button" onClick={send("email")} className="h-14 rounded-lg border-2 border-ink px-8 text-[17px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
              Send by email
            </button>
          </div>
          {sent && (
            <p role="status" className="mt-6 bg-neutral-100 px-5 py-4 text-[17px] font-semibold text-ink">
              {sent === "whatsapp" ? "WhatsApp opened with your message. Press send there." : "Your email app opened with your message. Press send there."} We reply during working hours.
            </p>
          )}
          <p className="mt-6 text-[15px] leading-relaxed text-neutral-700">
            We use your details only to reply to you.{" "}
            <Link href="/legal/privacy" className="font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-4">
              Privacy
            </Link>
          </p>
        </form>
        </div>
      </div>

      {/* ---------- Daftar: naqsha poori chaurai, pata us ke upar ---------- */}
      <section aria-label="Our office" className="relative bg-neutral-200">
        <iframe title="Season Marketing office on Google Maps" src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.address)}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-[260px] w-full border-0 lg:h-[460px]" />
        <div className="pointer-events-none lg:absolute lg:inset-0">
          <div className="mx-auto h-full max-w-7xl lg:flex lg:items-end lg:px-8 lg:pb-10">
            <div className="pointer-events-auto bg-ink px-4 py-8 text-white sm:px-6 lg:w-[400px] lg:rounded-2xl lg:p-8">
              <h2 className="font-wide text-[1.5rem] leading-[1.15] lg:text-[1.875rem]">Visit our office</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-white/90">{SITE.address}</p>
              <p className="mt-1 text-[16px] text-white/90">{SITE.supportHours.replace(" (PKT)", "")}</p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-12 items-center rounded-xl bg-brand-500 px-6 text-[16px] font-bold text-white transition-colors hover:bg-brand-600"
              >
                Get directions
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}