"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBuilding,
  faLocationDot,
  faSpinner,
  faPaperPlane,
  faPlus,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import {
  PROVINCES,
  CITIES,
  PROJECT_STATUS_OPTIONS,
} from "@/lib/constants/dropdowns";

interface ProjectFormProps {
  onSuccess?: () => void;
  defaultCity?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}

interface UnitType {
  name: string;
  size: string;
  price: string;
}

export default function ProjectForm({
  onSuccess,
  defaultCity = "lahore",
  initialData,
}: ProjectFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    developer: initialData?.developer ?? "",
    description: initialData?.description ?? "",
    province: initialData?.province ?? "punjab",
    city: initialData?.city ?? defaultCity,
    location: initialData?.location ?? "",
    status: initialData?.status ?? "under_construction",
    completionDate: initialData?.completionDate ?? "",
    startingPrice: initialData?.startingPrice
      ? String(initialData.startingPrice)
      : "",
  });

  const [unitTypes, setUnitTypes] = useState<UnitType[]>(
    initialData?.unitTypes ?? [{ name: "", size: "", price: "" }]
  );
  const [existingImages, setExistingImages] = useState<string[]>(
    initialData?.images ?? []
  );
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  const citiesForProvince = useMemo(
    () => CITIES.filter((c) => c.province === form.province),
    [form.province]
  );

  const update = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const updateUnit = (idx: number, field: keyof UnitType, value: string) => {
    setUnitTypes((prev) =>
      prev.map((u, i) => (i === idx ? { ...u, [field]: value } : u))
    );
  };

  const addUnit = () =>
    setUnitTypes((prev) => [...prev, { name: "", size: "", price: "" }]);

  const removeUnit = (idx: number) =>
    setUnitTypes((prev) => prev.filter((_, i) => i !== idx));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length + newImages.length + existingImages.length > 15) {
      return setFormError("Max 15 images allowed.");
    }
    setNewImages((prev) => [...prev, ...files]);
    setNewImagePreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
    setFormError("");
  };

  const removeNewImage = (idx: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== idx));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (idx: number) =>
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setErrors({});

    const errs: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 3)
      errs.name = "Project name required (min 3 chars).";
    if (!form.description.trim() || form.description.length < 20)
      errs.description = "Description must be at least 20 characters.";
    if (!form.location.trim()) errs.location = "Location is required.";
    if (!form.startingPrice || Number(form.startingPrice) <= 0)
      errs.startingPrice = "Enter a valid starting price.";
    if (existingImages.length === 0 && newImages.length === 0)
      errs.images = "At least one image is required.";

    if (Object.keys(errs).length > 0) return setErrors(errs);

    setIsLoading(true);
    try {
      let uploadedUrls: string[] = [];
      if (newImages.length > 0) {
        const fd = new FormData();
        newImages.forEach((img) => fd.append("images", img));
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: fd,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.success) {
          throw new Error(uploadData.error ?? "Image upload failed.");
        }
        uploadedUrls = uploadData.data.urls;
      }

      const finalImages = [...existingImages, ...uploadedUrls];

      const payload = {
        name: form.name.trim(),
        developer: form.developer.trim() || undefined,
        description: form.description.trim(),
        province: form.province || undefined,
        city: form.city.toLowerCase(),
        location: form.location.trim(),
        status: form.status,
        completionDate: form.completionDate || undefined,
        startingPrice: Number(form.startingPrice),
        unitTypes: unitTypes
          .filter((u) => u.name.trim() && u.size.trim())
          .map((u) => ({
            name: u.name.trim(),
            size: u.size.trim(),
            price: u.price ? Number(u.price) : undefined,
          })),
        images: finalImages,
      };

      const isEdit = !!initialData;
      const url = isEdit
        ? `/api/projects/${initialData._id}`
        : "/api/projects";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error ?? "Failed to save project.");

      if (onSuccess) onSuccess();
      else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save.");
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-lg border bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-neutral-400 focus:ring-2 ${
      hasError
        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
        : "border-neutral-200 focus:border-brand-500 focus:ring-brand-500/15"
    }`;
  const labelClass =
    "mb-2 block text-xs font-black uppercase tracking-wider text-neutral-600";

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {formError && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {formError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Basic */}
        <div className="space-y-5">
          <h3 className="flex items-center gap-2 border-b border-neutral-100 pb-2 text-lg font-black text-ink">
            <FontAwesomeIcon icon={faBuilding} className="h-4 w-4 text-brand-500" />{" "}
            Project Info
          </h3>

          <div>
            <label className={labelClass}>Project Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Bahria Town Phase 8"
              className={inputClass(!!errors.name)}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Developer</label>
            <input
              type="text"
              value={form.developer}
              onChange={(e) => update("developer", e.target.value)}
              placeholder="e.g. Bahria Town Pvt Ltd"
              className={inputClass(false)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Status *</label>
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
                className={inputClass(false)}
              >
                {PROJECT_STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Completion Date</label>
              <input
                type="date"
                value={form.completionDate}
                onChange={(e) => update("completionDate", e.target.value)}
                className={inputClass(false)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Starting Price (PKR) *</label>
            <input
              type="number"
              value={form.startingPrice}
              onChange={(e) => update("startingPrice", e.target.value)}
              placeholder="e.g. 8000000"
              className={inputClass(!!errors.startingPrice)}
            />
            {errors.startingPrice && (
              <p className="mt-1 text-xs text-red-600">{errors.startingPrice}</p>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="space-y-5">
          <h3 className="flex items-center gap-2 border-b border-neutral-100 pb-2 text-lg font-black text-ink">
            <FontAwesomeIcon
              icon={faLocationDot}
              className="h-4 w-4 text-brand-500"
            />{" "}
            Location
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Province</label>
              <select
                value={form.province}
                onChange={(e) => {
                  update("province", e.target.value);
                  const first = CITIES.find((c) => c.province === e.target.value);
                  if (first) update("city", first.value);
                }}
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
              <label className={labelClass}>City *</label>
              <select
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                className={inputClass(false)}
              >
                {citiesForProvince.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Address / Location *</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="e.g. Main Boulevard, Phase 8"
              className={inputClass(!!errors.location)}
            />
            {errors.location && (
              <p className="mt-1 text-xs text-red-600">{errors.location}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Project features, facilities, nearby areas..."
              className={`${inputClass(!!errors.description)} resize-none`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>
        </div>

        {/* Unit types */}
        <div className="lg:col-span-2">
          <label className={labelClass}>Unit Types</label>
          <div className="space-y-2">
            {unitTypes.map((u, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={u.name}
                  onChange={(e) => updateUnit(idx, "name", e.target.value)}
                  placeholder="Type (e.g. 5 Marla)"
                  className={inputClass(false)}
                />
                <input
                  type="text"
                  value={u.size}
                  onChange={(e) => updateUnit(idx, "size", e.target.value)}
                  placeholder="Size"
                  className={inputClass(false)}
                />
                <input
                  type="number"
                  value={u.price}
                  onChange={(e) => updateUnit(idx, "price", e.target.value)}
                  placeholder="Price"
                  className={inputClass(false)}
                />
                <button
                  type="button"
                  onClick={() => removeUnit(idx)}
                  disabled={unitTypes.length === 1}
                  className="shrink-0 rounded-lg border border-neutral-200 px-3 text-neutral-400 hover:border-red-300 hover:text-red-600 disabled:opacity-40"
                  aria-label="Remove unit"
                >
                  <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addUnit}
            className="mt-2 flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
          >
            <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> Add Unit Type
          </button>
        </div>

        {/* Images */}
        <div className="lg:col-span-2">
          <label className={labelClass}>Project Images * (Max 15)</label>

          {existingImages.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {existingImages.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-neutral-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Project image ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(idx)}
                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {newImagePreviews.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {newImagePreviews.map((src, idx) => (
                <div
                  key={`new-${idx}`}
                  className="group relative aspect-square overflow-hidden rounded-lg border-2 border-brand-300"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`New image ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(idx)}
                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-white px-4 py-6 text-center transition hover:border-brand-400 hover:bg-brand-50/30">
            <FontAwesomeIcon
              icon={faPlus}
              className="h-6 w-6 text-neutral-400"
            />
            <span className="text-sm font-medium text-neutral-600">
              Upload project images
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
          {errors.images && (
            <p className="mt-1 text-xs text-red-600">{errors.images}</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-end border-t border-neutral-100 pt-6">
        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isLoading ? (
            <>
              <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <FontAwesomeIcon icon={faPaperPlane} className="h-4 w-4" />
              {initialData ? "Update Project" : "Publish Project"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}