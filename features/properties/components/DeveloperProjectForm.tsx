// FILE PATH: features/properties/components/DeveloperProjectForm.tsx (FINAL)
"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faXmark,
  faImage,
  faCircleExclamation,
  faCircleInfo,
  faBuilding,
  faLocationDot,
  faMoneyBillWave,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons";
import { PROVINCES, CITIES, AMENITIES } from "@/lib/constants/dropdowns";

/**
 * Developer project form (create + edit).
 * Backend contract: POST /api/projects, PATCH /api/projects/[id]
 */

const BUILD_STATUSES = [
  "Launching Soon",
  "Under Construction",
  "Ready for Possession",
] as const;

const UNIT_TYPES = [
  "Apartment", "Flat", "House", "Villa", "Townhouse", "Penthouse",
  "Shop", "Office", "Plot", "Farmhouse",
] as const;

interface Props {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
  onSuccess: () => void;
  cancelHref: string;
}

export default function DeveloperProjectForm({ initialData, onSuccess, cancelHref }: Props) {
  const isEdit = !!initialData;

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    province: initialData?.province ?? "punjab",
    city: initialData?.city ?? "lahore",
    locality: initialData?.locality ?? "",
    location: initialData?.location ?? "",
    status: initialData?.status ?? "Launching Soon",
    unitType: initialData?.unitType ?? "Apartment",
    totalUnits: initialData?.totalUnits ? String(initialData.totalUnits) : "",
    soldUnits: initialData?.soldUnits ? String(initialData.soldUnits) : "0",
    startingPrice: initialData?.startingPrice ? String(initialData.startingPrice) : "",
    launchDate: initialData?.launchDate ? initialData.launchDate.slice(0, 10) : "",
    possessionDate: initialData?.possessionDate ? initialData.possessionDate.slice(0, 10) : "",
    amenities: (initialData?.amenities ?? []) as string[],
    brochureUrl: initialData?.brochureUrl ?? "",
    lat: initialData?.lat ? String(initialData.lat) : "",
    lng: initialData?.lng ? String(initialData.lng) : "",
  });

  const [existingImages, setExistingImages] = useState<string[]>(initialData?.images ?? []);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const citiesForProvince = useMemo(
    () => CITIES.filter((c) => c.province === form.province),
    [form.province]
  );

  const update = (field: keyof typeof form, value: string | string[]) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field as string]) setErrors((e) => ({ ...e, [field as string]: "" }));
  };

  const onProvinceChange = (province: string) => {
    const first = CITIES.find((c) => c.province === province);
    setForm((f) => ({ ...f, province, city: first ? first.value : f.city }));
  };

  const toggleAmenity = (a: string) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }));
  };

  const onImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length + newImages.length + existingImages.length > 10) {
      return setFormError("Max 10 images allowed in total.");
    }
    setNewImages((p) => [...p, ...files]);
    setNewPreviews((p) => [...p, ...files.map((f) => URL.createObjectURL(f))]);
    setFormError("");
    e.target.value = "";
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const errs: Record<string, string> = {};
    if (form.name.trim().length < 3) errs.name = "Project name must be at least 3 characters.";
    if (form.description.trim().length < 20) errs.description = "Description must be at least 20 characters.";
    if (form.location.trim().length < 3) errs.location = "Location is required.";
    if (!form.totalUnits || Number(form.totalUnits) < 1 || !Number.isInteger(Number(form.totalUnits)))
      errs.totalUnits = "Total units must be a whole number, at least 1.";
    if (!form.startingPrice || Number(form.startingPrice) <= 0)
      errs.startingPrice = "Enter a valid starting price.";
    if (isEdit && Number(form.soldUnits) > Number(form.totalUnits))
      errs.soldUnits = "Sold units cannot exceed total units.";
    if (existingImages.length === 0 && newImages.length === 0)
      errs.images = "At least one image is required.";

    if (Object.keys(errs).length > 0) return setErrors(errs);

    setIsLoading(true);
    try {
      let uploaded: string[] = [];
      if (newImages.length > 0) {
        const fd = new FormData();
        newImages.forEach((img) => fd.append("images", img));
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await up.json().catch(() => null);
        if (!up.ok || !upData?.success) throw new Error(upData?.error ?? "Image upload failed.");
        uploaded = upData.data?.urls ?? [];
        if (uploaded.length === 0) throw new Error("Image upload returned no URLs.");
      }

      const payload: Record<string, unknown> = {
        name: form.name.trim(),
        description: form.description.trim(),
        province: form.province || undefined,
        city: form.city,
        locality: form.locality.trim() || undefined,
        location: form.location.trim(),
        status: form.status,
        unitType: form.unitType,
        totalUnits: Number(form.totalUnits),
        startingPrice: Number(form.startingPrice),
        images: [...existingImages, ...uploaded],
        amenities: form.amenities,
        brochureUrl: form.brochureUrl.trim() || undefined,
        launchDate: form.launchDate || undefined,
        possessionDate: form.possessionDate || undefined,
        lat: form.lat ? Number(form.lat) : undefined,
        lng: form.lng ? Number(form.lng) : undefined,
      };
      if (isEdit) payload.soldUnits = Number(form.soldUnits) || 0;

      const res = await fetch(isEdit ? `/api/projects/${initialData._id}` : "/api/projects", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? `Failed to save project (HTTP ${res.status}).`);
      }

      onSuccess();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save project.");
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-lg border bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-neutral-400 focus:ring-2 ${
      hasError
        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
        : "border-neutral-200 focus:border-brand-500 focus:ring-brand-500/15"
    }`;
  const labelClass = "mb-2 block text-xs font-black uppercase tracking-wider text-neutral-600";
  const err = (k: string) =>
    errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null;

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {formError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 h-4 w-4 shrink-0" />
          {formError}
        </div>
      )}

      {/* 1. BASIC DETAILS */}
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
          <FontAwesomeIcon icon={faBuilding} className="h-4 w-4 text-brand-500" />
          <h2 className="text-sm font-black uppercase tracking-wider text-ink">Project details</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Project name</label>
            <input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Green Valley Residency"
              className={inputClass(!!errors.name)}
            />
            {err("name")}
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe the project, location advantages, unit types and payment plan (min 20 characters)."
              className={inputClass(!!errors.description)}
            />
            {err("description")}
          </div>
        </div>
      </section>

      {/* 2. LOCATION */}
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
          <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4 text-brand-500" />
          <h2 className="text-sm font-black uppercase tracking-wider text-ink">Location</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Province</label>
            <select
              value={form.province}
              onChange={(e) => onProvinceChange(e.target.value)}
              className={inputClass(false)}
            >
              {PROVINCES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>City</label>
            <select value={form.city} onChange={(e) => update("city", e.target.value)} className={inputClass(false)}>
              {citiesForProvince.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Locality / society</label>
            <input
              value={form.locality}
              onChange={(e) => update("locality", e.target.value)}
              placeholder="e.g. DHA Phase 6"
              className={inputClass(false)}
            />
          </div>
          <div>
            <label className={labelClass}>Address line</label>
            <input
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="e.g. Raiwind Road, near Bahria Orchard"
              className={inputClass(!!errors.location)}
            />
            {err("location")}
          </div>
          <div>
            <label className={labelClass}>Map Latitude (optional)</label>
            <input
              type="number"
              step="any"
              value={form.lat}
              onChange={(e) => update("lat", e.target.value)}
              placeholder="e.g. 31.5204"
              className={inputClass(false)}
            />
          </div>
          <div>
            <label className={labelClass}>Map Longitude (optional)</label>
            <input
              type="number"
              step="any"
              value={form.lng}
              onChange={(e) => update("lng", e.target.value)}
              placeholder="e.g. 74.3587"
              className={inputClass(false)}
            />
          </div>
        </div>
      </section>

      {/* 3. STATUS, UNITS & PRICING */}
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
          <FontAwesomeIcon icon={faMoneyBillWave} className="h-4 w-4 text-brand-500" />
          <h2 className="text-sm font-black uppercase tracking-wider text-ink">Status, units & pricing</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Build status</label>
            <select value={form.status} onChange={(e) => update("status", e.target.value)} className={inputClass(false)}>
              {BUILD_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Unit type</label>
            <select value={form.unitType} onChange={(e) => update("unitType", e.target.value)} className={inputClass(false)}>
              {UNIT_TYPES.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Starting price (PKR)</label>
            <input
              type="number"
              min={1}
              value={form.startingPrice}
              onChange={(e) => update("startingPrice", e.target.value)}
              placeholder="e.g. 8500000"
              className={inputClass(!!errors.startingPrice)}
            />
            {err("startingPrice")}
          </div>
          <div>
            <label className={labelClass}>Total units</label>
            <input
              type="number"
              min={1}
              value={form.totalUnits}
              onChange={(e) => update("totalUnits", e.target.value)}
              placeholder="e.g. 120"
              className={inputClass(!!errors.totalUnits)}
            />
            {err("totalUnits")}
          </div>
          {isEdit && (
            <div>
              <label className={labelClass}>Sold units</label>
              <input
                type="number"
                min={0}
                value={form.soldUnits}
                onChange={(e) => update("soldUnits", e.target.value)}
                className={inputClass(!!errors.soldUnits)}
              />
              {err("soldUnits")}
            </div>
          )}
          <div>
            <label className={labelClass}>Launch date (optional)</label>
            <input
              type="date"
              value={form.launchDate}
              onChange={(e) => update("launchDate", e.target.value)}
              className={inputClass(false)}
            />
          </div>
          <div>
            <label className={labelClass}>Possession date (optional)</label>
            <input
              type="date"
              value={form.possessionDate}
              onChange={(e) => update("possessionDate", e.target.value)}
              className={inputClass(false)}
            />
          </div>
        </div>
      </section>

      {/* 4. AMENITIES */}
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
          <FontAwesomeIcon icon={faListCheck} className="h-4 w-4 text-brand-500" />
          <h2 className="text-sm font-black uppercase tracking-wider text-ink">Amenities</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => {
            const active = form.amenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                }`}
              >
                {a}
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. IMAGES & BROCHURE */}
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
          <FontAwesomeIcon icon={faImage} className="h-4 w-4 text-brand-500" />
          <h2 className="text-sm font-black uppercase tracking-wider text-ink">Media</h2>
        </div>
        <div className="grid gap-4">
          <div>
            <label className={labelClass}>Project images (max 10)</label>
            <label
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition hover:bg-neutral-50 ${
                errors.images ? "border-red-300" : "border-neutral-300"
              }`}
            >
              <FontAwesomeIcon icon={faImage} className="h-6 w-6 text-neutral-400" />
              <span className="mt-2 text-sm font-bold text-ink">Click to upload images</span>
              <span className="text-xs text-neutral-500">JPG, PNG or WebP · First image is cover</span>
              <input type="file" accept="image/*" multiple onChange={onImages} className="hidden" />
            </label>
            {err("images")}

            {(existingImages.length > 0 || newPreviews.length > 0) && (
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {existingImages.map((src, i) => (
                  <div key={src + i} className="group relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setExistingImages((p) => p.filter((_, idx) => idx !== i))}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                      aria-label="Remove image"
                    >
                      <FontAwesomeIcon icon={faXmark} className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
                {newPreviews.map((src, i) => (
                  <div key={src} className="relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setNewImages((p) => p.filter((_, idx) => idx !== i));
                        setNewPreviews((p) => p.filter((_, idx) => idx !== i));
                      }}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                      aria-label="Remove image"
                    >
                      <FontAwesomeIcon icon={faXmark} className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>Brochure URL (optional)</label>
            <input
              value={form.brochureUrl}
              onChange={(e) => update("brochureUrl", e.target.value)}
              placeholder="https://example.com/brochure.pdf"
              className={inputClass(false)}
            />
          </div>
        </div>
      </section>

      {/* 6. DISCLAIMER */}
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12px] font-medium leading-relaxed text-amber-900">
        <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          Listing presence does not certify title, approvals or delivery promises. Provide accurate
          information only. Admin will review your project before publication.
        </p>
      </div>

      {/* ACTIONS */}
      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-2 border-t border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur sm:flex-row sm:justify-end">
        <Link
          href={cancelHref}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-neutral-300 bg-white px-6 text-sm font-bold text-ink transition hover:bg-neutral-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-8 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          {isLoading && <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />}
          {isEdit ? "Save changes" : "Submit project for review"}
        </button>
      </div>
    </form>
  );
}