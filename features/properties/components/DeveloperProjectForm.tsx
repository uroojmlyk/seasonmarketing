// FILE PATH: features/properties/components/DeveloperProjectForm.tsx
"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faXmark, faImage, faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { PROVINCES, CITIES } from "@/lib/constants/dropdowns";

/**
 * Developer project form (create + edit).
 * Backend contract: POST /api/projects, PATCH /api/projects/[id]
 * (lib/validations/project.schema.ts ke saath exact match).
 */

const BUILD_STATUSES = ["Launching Soon", "Under Construction", "Ready for Possession"] as const;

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
    city: initialData?.city ?? "Lahore",
    location: initialData?.location ?? "",
    status: initialData?.status ?? "Launching Soon",
    totalUnits: initialData?.totalUnits ? String(initialData.totalUnits) : "",
    soldUnits: initialData?.soldUnits ? String(initialData.soldUnits) : "0",
    startingPrice: initialData?.startingPrice ? String(initialData.startingPrice) : "",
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

  const update = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const onProvinceChange = (province: string) => {
    const first = CITIES.find((c) => c.province === province);
    setForm((f) => ({ ...f, province, city: first ? first.label : f.city }));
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
        location: form.location.trim(),
        status: form.status,
        totalUnits: Number(form.totalUnits),
        startingPrice: Number(form.startingPrice),
        images: [...existingImages, ...uploaded],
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

      {/* BASIC */}
      <section className="rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="mb-5 text-base font-black text-ink">Project details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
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
              rows={5}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe the project, location advantages, unit types and payment plan (min 20 characters)."
              className={inputClass(!!errors.description)}
            />
            {err("description")}
          </div>

          <div>
            <label className={labelClass}>Province</label>
            <select
              value={form.province}
              onChange={(e) => onProvinceChange(e.target.value)}
              className={inputClass(false)}
            >
              {PROVINCES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>City</label>
            <select value={form.city} onChange={(e) => update("city", e.target.value)} className={inputClass(false)}>
              {citiesForProvince.map((c) => (
                <option key={c.value} value={c.label}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Location / address</label>
            <input
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="e.g. Raiwind Road, near Bahria Orchard"
              className={inputClass(!!errors.location)}
            />
            {err("location")}
          </div>
        </div>
      </section>

      {/* STATUS & PRICING */}
      <section className="rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="mb-5 text-base font-black text-ink">Status, units and pricing</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Build status</label>
            <select value={form.status} onChange={(e) => update("status", e.target.value)} className={inputClass(false)}>
              {BUILD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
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
        </div>
      </section>

      {/* IMAGES */}
      <section className="rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="mb-1 text-base font-black text-ink">Project images</h2>
        <p className="mb-4 text-xs text-neutral-500">Upload up to 10 images. The first image is the cover.</p>

        <label
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition hover:bg-neutral-50 ${
            errors.images ? "border-red-300" : "border-neutral-300"
          }`}
        >
          <FontAwesomeIcon icon={faImage} className="h-6 w-6 text-neutral-400" />
          <span className="mt-2 text-sm font-bold text-ink">Click to upload images</span>
          <span className="text-xs text-neutral-500">JPG, PNG or WebP</span>
          <input type="file" accept="image/*" multiple onChange={onImages} className="hidden" />
        </label>
        {err("images")}

        {(existingImages.length > 0 || newPreviews.length > 0) && (
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {existingImages.map((src, i) => (
              <div key={src + i} className="group relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setExistingImages((p) => p.filter((_, idx) => idx !== i))}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                  aria-label="Remove image"
                >
                  <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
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
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                  aria-label="Remove image"
                >
                  <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={cancelHref}
          className="inline-flex h-12 items-center justify-center rounded-lg border border-neutral-300 bg-white px-6 text-sm font-bold text-ink transition hover:bg-neutral-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-8 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          {isLoading && <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />}
          {isEdit ? "Save changes" : "Submit project for review"}
        </button>
      </div>
    </form>
  );
}