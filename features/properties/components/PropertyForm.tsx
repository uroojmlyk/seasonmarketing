// FILE PATH: features/properties/components/PropertyForm.tsx   (REPLACE)
// Listing post / edit form (owner, agent, agency, developer waghera + admin).
// Sections: type, location, size, price, title, features, photos, ownership + documents.
// Right side: checklist + preview + Submit. Verification documents ke baghair
// listing review (admin) tak nahi jati: form bhi rokta hai aur server bhi.
"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBuilding,
  faCheck,
  faCircleCheck,
  faCloudArrowUp,
  faFilePdf,
  faHouse,
  faImage,
  faLocationDot,
  faLock,
  faMapLocationDot,
  faStar,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  Alert,
  Checkbox,
  ChipGroup,
  Field,
  PrimaryButton,
  SelectInput,
  Spinner,
  TextArea,
  TextInput,
  shrinkImage,
} from "@/features/auth/components/AuthUI";
import {
  AMENITIES,
  AREA_UNITS,
  CITIES,
  FURNISHING_OPTIONS,
  POSSESSION_OPTIONS,
  PROVINCES,
  getTypesByCategory,
} from "@/lib/constants/dropdowns";
import { LISTING_DOC_LABEL, LISTING_DOC_SLOTS, OWNERSHIP_TYPES, missingListingDocs } from "@/lib/constants/listing-docs";
import { formatPkr } from "@/lib/formatters/currency";

type Category = "homes" | "plots" | "commercial";

interface PropertyFormProps {
  onSuccess?: () => void;
  defaultCity?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}

interface ListingDoc {
  type: string;
  url: string;
  uploadedAt?: string;
  fileName?: string;
  isPdf?: boolean;
}

const MAX_IMAGES = 20;
const CATEGORY_TILES: { value: Category; label: string; text: string; icon: IconDefinition }[] = [
  { value: "homes", label: "Home", text: "House, flat, portion, room", icon: faHouse },
  { value: "plots", label: "Plot", text: "Residential, commercial, file, land", icon: faMapLocationDot },
  { value: "commercial", label: "Commercial", text: "Shop, office, warehouse, building", icon: faBuilding },
];

const SECTION_OF: Record<string, string> = {
  type: "s-type",
  city: "s-location",
  location: "s-location",
  society: "s-location",
  area: "s-size",
  price: "s-price",
  advanceAmount: "s-price",
  monthlyInstallment: "s-price",
  title: "s-title",
  description: "s-title",
  images: "s-photos",
  videoUrl: "s-photos",
  docs: "s-docs",
};

const num = (v: string) => {
  const n = Number(v.replace(/,/g, ""));
  return v.trim() !== "" && Number.isFinite(n) ? n : undefined;
};
const digits = (v: string) => v.replace(/[^\d]/g, "");
const groupDigits = (v: string) => (v ? Number(v).toLocaleString("en-PK") : "");
const isPdfUrl = (u: string) => /\.pdf($|\?)/i.test(u) || u.includes("/raw/");

/* ---------------- layout parts ---------------- */

function Card({ id, step, title, text, children }: { id: string; step: number; title: string; text?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-start gap-3.5 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white">{step}</span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">{title}</h2>
          {text && <p className="mt-0.5 text-sm text-neutral-500">{text}</p>}
        </div>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function Segmented({ value, options, onChange }: { value: string; options: readonly { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex w-full rounded-lg border border-neutral-300 bg-neutral-50 p-1 sm:w-auto" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-10 flex-1 rounded-md px-6 text-sm font-semibold transition-colors sm:flex-none ${
            value === o.value ? "bg-ink text-white shadow-sm" : "text-neutral-600 hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function MoneyInput({ id, value, onValue, error, placeholder, suffix }: { id: string; value: string; onValue: (v: string) => void; error?: string; placeholder?: string; suffix?: string }) {
  const n = Number(value);
  return (
    <div>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-neutral-500">PKR</span>
        <TextInput
          id={id}
          inputMode="numeric"
          value={groupDigits(value)}
          onValue={(v) => onValue(digits(v).slice(0, 12))}
          placeholder={placeholder}
          error={error}
          className="pl-14!"
        />
      </div>
      {n > 0 && (
        <p className="mt-1.5 text-[13px] font-semibold text-brand-700">
          {formatPkr(n)}
          {suffix ? ` ${suffix}` : ""}
        </p>
      )}
    </div>
  );
}

/* ---------------- main ---------------- */

export default function PropertyForm({ onSuccess, defaultCity = "lahore", initialData }: PropertyFormProps) {
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.role === "super_admin" || user?.role === "moderator";
  const isEdit = !!initialData;

  const initialArea: string[] = initialData?.area?.split(" ") ?? [];
  const initialCity = initialData?.city ?? defaultCity;
  const initialProvince = initialData?.province ?? CITIES.find((c) => c.value === initialCity)?.province ?? "punjab";

  const [f, setF] = useState({
    purpose: initialData?.purpose ?? "For Sale",
    category: (initialData?.category ?? "homes") as Category,
    type: initialData?.type ?? "house",
    province: initialProvince,
    city: initialCity,
    society: initialData?.society ?? "",
    block: initialData?.block ?? "",
    locality: initialData?.locality ?? "",
    location: initialData?.location ?? "",
    unitNumber: initialData?.unitNumber ?? "",
    area: initialData?.areaValue !== undefined ? String(initialData.areaValue) : initialArea[0] ?? "",
    areaUnit: initialData?.areaUnit ?? (initialArea.slice(1).join(" ") || "Marla"),
    beds: initialData?.beds !== undefined ? String(initialData.beds) : "",
    baths: initialData?.baths !== undefined ? String(initialData.baths) : "",
    kitchens: initialData?.kitchens !== undefined ? String(initialData.kitchens) : "",
    floors: initialData?.floors !== undefined ? String(initialData.floors) : "",
    yearBuilt: initialData?.yearBuilt ? String(initialData.yearBuilt) : "",
    furnishing: initialData?.furnishing ?? "",
    possessionStatus: initialData?.possessionStatus ?? "",
    price: initialData?.price ? String(initialData.price) : "",
    advanceAmount: initialData?.advanceAmount ? String(initialData.advanceAmount) : "",
    monthlyInstallment: initialData?.monthlyInstallment ? String(initialData.monthlyInstallment) : "",
    installmentMonths: initialData?.installmentMonths ? String(initialData.installmentMonths) : "",
    securityDeposit: initialData?.securityDeposit ? String(initialData.securityDeposit) : "",
    availableFrom: initialData?.availableFrom ? String(initialData.availableFrom).slice(0, 10) : "",
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    videoUrl: initialData?.videoUrl ?? "",
    ownershipType: (initialData?.ownershipType ?? (user && user.role !== "owner" ? "authorized" : "owner")) as string,
  });
  const [priceNegotiable, setPriceNegotiable] = useState<boolean>(!!initialData?.priceNegotiable);
  const [installments, setInstallments] = useState<boolean>(!!initialData?.installmentAvailable);
  const [amenities, setAmenities] = useState<string[]>(initialData?.amenities ?? []);
  const [images, setImages] = useState<{ key: string; url?: string; file?: File; preview?: string }[]>(
    (initialData?.images ?? []).map((u: string, i: number) => ({ key: `old-${i}`, url: u }))
  );
  const [docs, setDocs] = useState<ListingDoc[]>(initialData?.verificationDocuments ?? []);
  const [docBusy, setDocBusy] = useState<string | null>(null);
  const [docError, setDocError] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const docInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const imageInput = useRef<HTMLInputElement>(null);

  const isPlot = f.category === "plots";
  const isHome = f.category === "homes";
  const isRent = f.purpose === "For Rent";
  const types = useMemo(() => getTypesByCategory(f.category), [f.category]);
  const cities = useMemo(() => CITIES.filter((c) => c.province === f.province), [f.province]);

  // Category badle to type bhi us category ka ho
  useEffect(() => {
    if (!types.some((t) => t.value === f.type)) setF((p) => ({ ...p, type: types[0]?.value ?? "" }));
  }, [types, f.type]);

  // Previews free karo
  useEffect(() => () => images.forEach((i) => i.preview && URL.revokeObjectURL(i.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof f) => (v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const typeLabel = types.find((t) => t.value === f.type)?.label ?? "";
  const cityLabel = CITIES.find((c) => c.value === f.city)?.label ?? f.city;
  const placeName = [f.block, f.society || f.locality].filter(Boolean).join(", ");
  const suggestedTitle = [
    f.area ? `${f.area} ${f.areaUnit}` : "",
    typeLabel,
    isRent ? "for Rent" : "for Sale",
    placeName || cityLabel ? `in ${[placeName, cityLabel].filter(Boolean).join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const missingDocs = isAdmin ? [] : missingListingDocs(docs, f.ownershipType);

  /* ---------- checklist ---------- */
  const checks = [
    { id: "s-type", label: "Property type", ok: !!f.type },
    { id: "s-location", label: "Location", ok: !!f.city && f.location.trim().length >= 3 },
    { id: "s-size", label: "Size", ok: !!num(f.area) },
    { id: "s-price", label: isRent ? "Monthly rent" : "Price", ok: (num(f.price) ?? 0) > 0 },
    { id: "s-title", label: "Title and description", ok: f.title.trim().length >= 10 && f.description.trim().length >= 20 },
    { id: "s-photos", label: "Photos", ok: images.length > 0 },
    { id: "s-docs", label: "Verification documents", ok: missingDocs.length === 0 },
  ];
  const doneCount = checks.filter((c) => c.ok).length;

  /* ---------- images ---------- */
  function addImages(list: FileList | null) {
    if (!list) return;
    const room = MAX_IMAGES - images.length;
    const files = Array.from(list).filter((x) => x.type.startsWith("image/"));
    if (files.length > room) setFormError(`You can add up to ${MAX_IMAGES} photos.`);
    const next = files.slice(0, room).map((file, i) => ({ key: `new-${Date.now()}-${i}`, file, preview: URL.createObjectURL(file) }));
    setImages((p) => [...p, ...next]);
    if (errors.images) setErrors((e) => ({ ...e, images: "" }));
  }
  const removeImage = (key: string) =>
    setImages((p) => {
      const it = p.find((x) => x.key === key);
      if (it?.preview) URL.revokeObjectURL(it.preview);
      return p.filter((x) => x.key !== key);
    });
  const makeCover = (key: string) => setImages((p) => [...p.filter((x) => x.key === key), ...p.filter((x) => x.key !== key)]);

  /* ---------- documents (turant private upload) ---------- */
  async function uploadDoc(type: string, list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    if (file.type === "application/pdf" && file.size > 4 * 1024 * 1024) return setDocError("PDF must be 4MB or smaller.");
    setDocError("");
    setDocBusy(type);
    try {
      const small = await shrinkImage(file, 1800, 0.88);
      const fd = new FormData();
      fd.append("type", type);
      fd.append("file", small);
      const res = await fetch("/api/properties/documents", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Upload failed.");
      setDocs((p) => [...p.filter((d) => d.type !== type), json.data.document]);
      if (errors.docs) setErrors((e) => ({ ...e, docs: "" }));
    } catch (e) {
      setDocError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setDocBusy(null);
    }
  }

  /* ---------- submit ---------- */
  function validate() {
    const e: Record<string, string> = {};
    if (!f.city) e.city = "Choose the city.";
    if (f.location.trim().length < 3) e.location = "Enter the street or area address.";
    if (!num(f.area) || (num(f.area) ?? 0) <= 0) e.area = "Enter the size.";
    if (!num(f.price) || (num(f.price) ?? 0) <= 0) e.price = isRent ? "Enter the monthly rent." : "Enter the price.";
    if (!isRent && installments) {
      if (!num(f.advanceAmount)) e.advanceAmount = "Enter the down payment.";
      if (!num(f.monthlyInstallment)) e.monthlyInstallment = "Enter the monthly instalment.";
    }
    if (f.title.trim().length < 10) e.title = "Title must be at least 10 characters.";
    if (f.description.trim().length < 20) e.description = "Description must be at least 20 characters.";
    if (!images.length) e.images = "Add at least one photo.";
    if (f.videoUrl.trim() && !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com|tiktok\.com|vimeo\.com)\//i.test(f.videoUrl.trim()))
      e.videoUrl = "Paste a YouTube, Facebook, Instagram, TikTok or Vimeo link.";
    if (missingDocs.length) e.docs = `Upload: ${missingDocs.join(", ")}.`;
    return e;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setFormError("");
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(SECTION_OF[first] ?? "s-type")?.scrollIntoView({ behavior: "smooth", block: "start" });
      setFormError(e.docs && Object.keys(e).length === 1 ? "Your listing is ready, but it cannot be sent for review until the verification documents are uploaded." : "Please fix the highlighted fields.");
      return;
    }

    try {
      /* 1. Nayi photos ek ek karke (Vercel par request 4.5MB tak) */
      const finalImages: string[] = [];
      const pending = images.filter((i) => i.file).length;
      let doneUp = 0;
      for (const img of images) {
        if (img.url) {
          finalImages.push(img.url);
          continue;
        }
        doneUp++;
        setSaving(`Uploading photo ${doneUp} of ${pending}`);
        const small = await shrinkImage(img.file!, 1600, 0.85);
        const fd = new FormData();
        fd.append("images", small);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) throw new Error(json?.error ?? "Photo upload failed.");
        finalImages.push(json.data.urls[0]);
      }

      /* 2. Payload */
      setSaving(isEdit ? "Saving changes" : "Sending for review");
      const area = num(f.area);
      const payload = {
        title: f.title.trim(),
        description: f.description.trim(),
        price: num(f.price),
        purpose: f.purpose,
        category: f.category,
        type: f.type.toLowerCase(),
        province: f.province || undefined,
        city: f.city.toLowerCase(),
        society: f.society.trim() || undefined,
        block: f.block.trim() || undefined,
        locality: f.locality.trim() || undefined,
        location: f.location.trim(),
        unitNumber: f.unitNumber.trim() || undefined,
        area: area !== undefined ? `${area} ${f.areaUnit}` : f.area.trim(),
        areaUnit: f.areaUnit || undefined,
        areaValue: area,
        beds: isHome ? num(f.beds) : undefined,
        baths: !isPlot ? num(f.baths) : undefined,
        kitchens: isHome ? num(f.kitchens) : undefined,
        floors: !isPlot ? num(f.floors) : undefined,
        yearBuilt: !isPlot ? num(f.yearBuilt) : undefined,
        furnishing: !isPlot ? f.furnishing || undefined : undefined,
        possessionStatus: f.possessionStatus || undefined,
        priceNegotiable,
        installmentAvailable: !isRent && installments,
        advanceAmount: !isRent && installments ? num(f.advanceAmount) : undefined,
        monthlyInstallment: !isRent && installments ? num(f.monthlyInstallment) : undefined,
        installmentMonths: !isRent && installments ? num(f.installmentMonths) : undefined,
        securityDeposit: isRent ? num(f.securityDeposit) : undefined,
        availableFrom: isRent && f.availableFrom ? f.availableFrom : undefined,
        videoUrl: f.videoUrl.trim() || undefined,
        ownershipType: f.ownershipType,
        amenities,
        images: finalImages,
        verificationDocuments: docs.map((d) => ({ type: d.type, url: d.url, uploadedAt: d.uploadedAt })),
      };

      const res = await fetch(isEdit ? `/api/properties/${initialData._id}` : "/api/properties", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not save the listing.");

      // Upload ho chuki photos ab URL hain (dobara submit par dobara upload na hon)
      setImages(finalImages.map((u, i) => ({ key: `old-${i}`, url: u })));
      if (onSuccess) onSuccess();
      else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the listing.");
      setSaving(null);
    }
  }

  const busy = !!saving;

  /* ---------------- render ---------------- */
  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        {formError && <Alert>{formError}</Alert>}

        {/* 1. Type */}
        <Card id="s-type" step={1} title="What are you listing?" text="Choose sale or rent and the kind of property.">
          <div className="space-y-5">
            <Segmented value={f.purpose} onChange={set("purpose")} options={[{ value: "For Sale", label: "Sell" }, { value: "For Rent", label: "Rent out" }]} />

            <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Category">
              {CATEGORY_TILES.map((c) => {
                const on = f.category === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("category")(c.value)}
                    className={`flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-colors ${on ? "border-brand-500 bg-brand-50/50" : "border-neutral-200 hover:border-neutral-300"}`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${on ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-600"}`}>
                      <FontAwesomeIcon icon={c.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-ink">{c.label}</span>
                      <span className="block truncate text-xs text-neutral-500">{c.text}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-neutral-800">Property type</p>
              <div className="flex flex-wrap gap-2">
                {types.map((t) => {
                  const on = f.type === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set("type")(t.value)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        on ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      {on && <FontAwesomeIcon icon={faCheck} className="h-3 w-3 text-brand-400" />}
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* 2. Location */}
        <Card id="s-location" step={2} title="Location" text="Buyers search by city and society, so be as exact as you can.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="province" label="Province">
              <SelectInput
                id="province"
                value={f.province}
                onValue={(v) => {
                  const first = CITIES.find((c) => c.province === v);
                  setF((p) => ({ ...p, province: v, city: first?.value ?? "" }));
                }}
                options={PROVINCES}
              />
            </Field>
            <Field id="city" label="City" error={errors.city}>
              <SelectInput id="city" value={f.city} onValue={set("city")} options={cities} error={errors.city} placeholder="Select city" />
            </Field>
            <Field id="society" label="Society or area" required={false}>
              <TextInput id="society" value={f.society} onValue={set("society")} placeholder="e.g. DHA, Bahria Town, Gulberg" maxLength={120} />
            </Field>
            <Field id="block" label="Block, phase or sector" required={false}>
              <TextInput id="block" value={f.block} onValue={set("block")} placeholder="e.g. Phase 6, Block C" maxLength={80} />
            </Field>
            <Field id="location" label="Street address" error={errors.location} hint="Street or road name. Shown on the listing.">
              <TextInput id="location" value={f.location} onValue={set("location")} placeholder="e.g. Street 12, near Main Boulevard" maxLength={200} error={errors.location} hasHint />
            </Field>
            <Field id="unitNumber" label="House, plot or unit number" required={false} hint="Only our team sees this. Never shown publicly.">
              <div className="relative">
                <TextInput id="unitNumber" value={f.unitNumber} onValue={set("unitNumber")} placeholder="e.g. House 214" maxLength={40} hasHint className="pr-10!" />
                <FontAwesomeIcon icon={faLock} className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              </div>
            </Field>
          </div>
        </Card>

        {/* 3. Size and details */}
        <Card id="s-size" step={3} title="Size and details">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="area" label="Size" error={errors.area}>
              <div className="flex gap-2">
                <TextInput id="area" inputMode="decimal" value={f.area} onValue={(v) => set("area")(v.replace(/[^\d.]/g, "").slice(0, 9))} placeholder="e.g. 10" error={errors.area} className="min-w-0 flex-1" />
                <div className="w-36 shrink-0">
                  <SelectInput id="areaUnit" aria-label="Unit" value={f.areaUnit} onValue={set("areaUnit")} options={AREA_UNITS} placeholder="Unit" />
                </div>
              </div>
            </Field>
            <Field id="possessionStatus" label={isPlot ? "Possession" : "Condition"} required={false}>
              <SelectInput id="possessionStatus" value={f.possessionStatus} onValue={set("possessionStatus")} options={POSSESSION_OPTIONS} placeholder="Not specified" />
            </Field>

            {!isPlot && (
              <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-4">
                {isHome && (
                  <Field id="beds" label="Bedrooms" required={false}>
                    <TextInput id="beds" inputMode="numeric" value={f.beds} onValue={(v) => set("beds")(digits(v).slice(0, 2))} placeholder="0" />
                  </Field>
                )}
                <Field id="baths" label="Bathrooms" required={false}>
                  <TextInput id="baths" inputMode="numeric" value={f.baths} onValue={(v) => set("baths")(digits(v).slice(0, 2))} placeholder="0" />
                </Field>
                {isHome && (
                  <Field id="kitchens" label="Kitchens" required={false}>
                    <TextInput id="kitchens" inputMode="numeric" value={f.kitchens} onValue={(v) => set("kitchens")(digits(v).slice(0, 2))} placeholder="0" />
                  </Field>
                )}
                <Field id="floors" label="Floors" required={false}>
                  <TextInput id="floors" inputMode="numeric" value={f.floors} onValue={(v) => set("floors")(digits(v).slice(0, 2))} placeholder="0" />
                </Field>
              </div>
            )}

            {!isPlot && (
              <>
                <Field id="furnishing" label="Furnishing" required={false}>
                  <SelectInput id="furnishing" value={f.furnishing} onValue={set("furnishing")} options={FURNISHING_OPTIONS} placeholder="Not specified" />
                </Field>
                <Field id="yearBuilt" label="Year built" required={false}>
                  <TextInput id="yearBuilt" inputMode="numeric" value={f.yearBuilt} onValue={(v) => set("yearBuilt")(digits(v).slice(0, 4))} placeholder="e.g. 2018" />
                </Field>
              </>
            )}
          </div>
        </Card>

        {/* 4. Price */}
        <Card id="s-price" step={4} title={isRent ? "Rent" : "Price"} text={isRent ? "Monthly rent and deposit." : "Total demand. Add instalment details if you offer them."}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="price" label={isRent ? "Monthly rent" : "Demand (total price)"} error={errors.price}>
              <MoneyInput id="price" value={f.price} onValue={set("price")} error={errors.price} placeholder={isRent ? "e.g. 85,000" : "e.g. 2,50,00,000"} suffix={isRent ? "per month" : ""} />
            </Field>
            <div className="flex items-end pb-3">
              <Checkbox id="negotiable" checked={priceNegotiable} onChange={setPriceNegotiable}>
                Price is negotiable
              </Checkbox>
            </div>

            {isRent ? (
              <>
                <Field id="securityDeposit" label="Security deposit" required={false}>
                  <MoneyInput id="securityDeposit" value={f.securityDeposit} onValue={set("securityDeposit")} placeholder="e.g. 1,70,000" />
                </Field>
                <Field id="availableFrom" label="Available from" required={false}>
                  <TextInput id="availableFrom" type="date" value={f.availableFrom} onValue={set("availableFrom")} />
                </Field>
              </>
            ) : (
              <div className="space-y-4 sm:col-span-2">
                <Checkbox id="installments" checked={installments} onChange={setInstallments}>
                  Available on instalments
                </Checkbox>
                {installments && (
                  <div className="grid gap-4 rounded-xl bg-neutral-50 p-4 sm:grid-cols-3">
                    <Field id="advanceAmount" label="Down payment" error={errors.advanceAmount}>
                      <MoneyInput id="advanceAmount" value={f.advanceAmount} onValue={set("advanceAmount")} error={errors.advanceAmount} />
                    </Field>
                    <Field id="monthlyInstallment" label="Monthly instalment" error={errors.monthlyInstallment}>
                      <MoneyInput id="monthlyInstallment" value={f.monthlyInstallment} onValue={set("monthlyInstallment")} error={errors.monthlyInstallment} />
                    </Field>
                    <Field id="installmentMonths" label="Number of months" required={false}>
                      <TextInput id="installmentMonths" inputMode="numeric" value={f.installmentMonths} onValue={(v) => set("installmentMonths")(digits(v).slice(0, 3))} placeholder="e.g. 36" />
                    </Field>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* 5. Title and description */}
        <Card id="s-title" step={5} title="Title and description" text="A clear title and honest description get more serious enquiries.">
          <div className="space-y-5">
            <Field
              id="title"
              label="Listing title"
              error={errors.title}
              aside={
                suggestedTitle.length >= 10 && suggestedTitle !== f.title ? (
                  <button type="button" onClick={() => set("title")(suggestedTitle.slice(0, 150))} className="text-[13px] font-semibold text-brand-700 hover:underline">
                    Use suggested title
                  </button>
                ) : undefined
              }
              hint={suggestedTitle.length >= 10 && suggestedTitle !== f.title ? `Suggested: ${suggestedTitle}` : undefined}
            >
              <TextInput id="title" value={f.title} onValue={set("title")} placeholder="e.g. 10 Marla House for Sale in DHA Phase 6, Lahore" maxLength={150} error={errors.title} hasHint />
            </Field>
            <Field id="description" label="Description" error={errors.description}>
              <TextArea
                id="description"
                rows={6}
                value={f.description}
                onValue={set("description")}
                maxLength={5000}
                error={errors.description}
                placeholder="Describe the layout, condition, what is nearby (schools, mosque, market) and anything a buyer should know."
              />
            </Field>
          </div>
        </Card>

        {/* 6. Features */}
        <Card id="s-features" step={6} title="Features and amenities" text="Tick everything the property has.">
          <ChipGroup label="Features" options={AMENITIES.map((a) => ({ value: a, label: a }))} value={amenities} onChange={setAmenities} />
        </Card>

        {/* 7. Photos */}
        <Card id="s-photos" step={7} title="Photos and video" text="Listings with 5 or more clear photos get many more enquiries. The first photo is the cover.">
          <div className="space-y-4">
            {images.length > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, i) => (
                  <li key={img.key} className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-neutral-100 ring-1 ring-neutral-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url ?? img.preview} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                    {i === 0 ? (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-brand-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                        <FontAwesomeIcon icon={faStar} className="h-2.5 w-2.5" /> Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makeCover(img.key)}
                        className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        Make cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(img.key)}
                      aria-label={`Remove photo ${i + 1}`}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-red-600"
                    >
                      <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => imageInput.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addImages(e.dataTransfer.files);
                }}
                className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                  errors.images ? "border-red-400 bg-red-50/40" : "border-neutral-300 hover:border-brand-500 hover:bg-brand-50/40"
                }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                  <FontAwesomeIcon icon={faImage} className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-ink">Add photos</span>
                <span className="text-[13px] text-neutral-500">
                  JPG, PNG or WebP. {images.length}/{MAX_IMAGES} added. Large photos are resized automatically.
                </span>
              </button>
            )}
            <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => {
              addImages(e.target.files);
              e.target.value = "";
            }} />
            {errors.images && <p className="text-[13px] font-medium text-red-600">{errors.images}</p>}

            <Field id="videoUrl" label="Video link" required={false} error={errors.videoUrl} hint="YouTube, Facebook, Instagram, TikTok or Vimeo">
              <TextInput id="videoUrl" type="url" inputMode="url" value={f.videoUrl} onValue={set("videoUrl")} placeholder="https://youtube.com/watch?v=..." maxLength={300} error={errors.videoUrl} hasHint />
            </Field>
          </div>
        </Card>

        {/* 8. Ownership + documents */}
        <Card
          id="s-docs"
          step={8}
          title="Ownership and verification"
          text={
            isAdmin
              ? "Documents are optional for admins."
              : "Required. Your listing is sent to our team only after these are uploaded. Documents are private and never shown on the listing."
          }
        >
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Ownership">
              {OWNERSHIP_TYPES.map((o) => {
                const on = f.ownershipType === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("ownershipType")(o.value)}
                    className={`rounded-xl border-2 p-4 text-left transition-colors ${on ? "border-brand-500 bg-brand-50/50" : "border-neutral-200 hover:border-neutral-300"}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-semibold text-ink">{o.label}</span>
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300"}`}>
                        {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                      </span>
                    </span>
                    <span className="mt-1 block text-[13px] text-neutral-600">{o.text}</span>
                  </button>
                );
              })}
            </div>

            {docError && <Alert>{docError}</Alert>}
            {errors.docs && !docError && <Alert>{errors.docs}</Alert>}

            <ul className="grid gap-3 sm:grid-cols-2">
              {LISTING_DOC_SLOTS.filter((s) => s.need !== "authorized" || f.ownershipType === "authorized").map((slot) => {
                const doc = docs.find((d) => d.type === slot.type);
                const ownershipDone = docs.some((d) => d.type === "ownership_proof" || d.type === "allotment_letter");
                const required = !isAdmin && (slot.need === "always" || slot.need === "authorized" || (slot.need === "ownership" && !ownershipDone));
                const pdf = doc ? doc.isPdf ?? isPdfUrl(doc.url) : false;
                return (
                  <li key={slot.type} className={`flex items-center gap-3 rounded-xl border p-3 ${doc ? "border-emerald-200 bg-emerald-50/40" : "border-neutral-200"}`}>
                    {doc ? (
                      pdf ? (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                          <FontAwesomeIcon icon={faFilePdf} className="h-5 w-5" />
                        </span>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={doc.url} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-neutral-200" />
                      )
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
                        <FontAwesomeIcon icon={faLock} className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-ink">
                        {slot.label}
                        {required && !doc && <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">Required</span>}
                        {doc && <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 text-emerald-600" />}
                      </p>
                      <p className="truncate text-xs text-neutral-500">{doc ? doc.fileName || "Uploaded" : slot.hint}</p>
                    </div>
                    <input
                      ref={(el) => {
                        docInputs.current[slot.type] = el;
                      }}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="sr-only"
                      aria-label={`Upload ${slot.label}`}
                      onChange={(e) => {
                        uploadDoc(slot.type, e.target.files);
                        e.target.value = "";
                      }}
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      {doc && (
                        <button
                          type="button"
                          aria-label={`Remove ${slot.label}`}
                          onClick={() => setDocs((p) => p.filter((d) => d.type !== slot.type))}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!!docBusy || busy}
                        onClick={() => docInputs.current[slot.type]?.click()}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-semibold text-ink hover:bg-neutral-50 disabled:opacity-50"
                      >
                        {docBusy === slot.type ? <Spinner /> : <FontAwesomeIcon icon={faCloudArrowUp} className="h-3.5 w-3.5" />}
                        {doc ? "Replace" : "Upload"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {docs.some((d) => !LISTING_DOC_SLOTS.some((s) => s.type === d.type)) && (
              <p className="text-[13px] text-neutral-500">
                Also attached: {docs.filter((d) => !LISTING_DOC_SLOTS.some((s) => s.type === d.type)).map((d) => LISTING_DOC_LABEL[d.type] ?? d.type).join(", ")}
              </p>
            )}
            <p className="flex items-start gap-2 text-[13px] leading-relaxed text-neutral-500">
              <FontAwesomeIcon icon={faLock} className="mt-0.5 h-3 w-3 shrink-0" />
              Files are stored privately. Only the Season Marketing verification team can open them. JPG, PNG or PDF up to 4MB.
            </p>
          </div>
        </Card>
      </div>

      {/* Side: preview + checklist + submit */}
      <aside className="space-y-4 lg:sticky lg:top-20">
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="relative aspect-[16/10] bg-neutral-100">
            {images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[0].url ?? images[0].preview} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-neutral-400">
                <FontAwesomeIcon icon={faImage} className="h-8 w-8" />
              </div>
            )}
            <span className="absolute left-3 top-3 rounded-md bg-ink px-2 py-0.5 text-[11px] font-semibold text-white">{isRent ? "For Rent" : "For Sale"}</span>
          </div>
          <div className="p-4">
            <p className="text-lg font-bold text-ink">
              {num(f.price) ? `PKR ${formatPkr(num(f.price)!)}` : "Price"}
              {isRent && num(f.price) ? <span className="text-sm font-medium text-neutral-500"> / month</span> : null}
            </p>
            <p className="mt-0.5 line-clamp-2 text-sm font-medium text-neutral-800">{f.title || suggestedTitle || "Your listing title"}</p>
            <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-neutral-500">
              <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />
              {[placeName, cityLabel].filter(Boolean).join(", ") || "Location"}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-ink">Listing checklist</p>
            <span className="text-xs font-semibold text-neutral-500">
              {doneCount}/{checks.length}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${(doneCount / checks.length) * 100}%` }} />
          </div>
          <ul className="mt-3 space-y-0.5">
            {checks.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left text-sm hover:bg-neutral-50"
                >
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${c.ok ? "bg-emerald-600 text-white" : "border border-neutral-300"}`}>
                    {c.ok && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                  </span>
                  <span className={c.ok ? "text-neutral-700" : "font-medium text-ink"}>{c.label}</span>
                  {!c.ok && c.id === "s-docs" && <span className="ml-auto text-[11px] font-semibold text-brand-700">Required</span>}
                </button>
              </li>
            ))}
          </ul>

          <PrimaryButton type="submit" loading={busy} loadingText={saving ?? "Saving"} className="mt-4 w-full">
            {isEdit ? (isAdmin ? "Save changes" : "Save and send for review") : isAdmin ? "Publish listing" : "Submit for review"}
          </PrimaryButton>
          <p className="mt-3 text-[13px] leading-relaxed text-neutral-500">
            {isAdmin
              ? "Listings posted by admins go live straight away."
              : missingDocs.length
                ? "Upload the verification documents to send this listing to our team."
                : "Our team usually reviews new listings within 24 hours. Edited listings are reviewed again."}
          </p>
        </div>
      </aside>
    </form>
  );
}