"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faImage,
  faXmark,
  faSpinner,
  faHouse,
  faLocationDot,
  faCheckCircle,
  faPaperPlane,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  PROVINCES,
  CITIES,
  PROPERTY_CATEGORIES,
  getTypesByCategory,
  PURPOSES,
  AREA_UNITS,
  FURNISHING_OPTIONS,
  POSSESSION_OPTIONS,
  AMENITIES,
} from "@/lib/constants/dropdowns";
import VerificationUpload, {
  type UploadedDoc,
} from "@/features/properties/components/VerificationUpload";
import type { PropertyCategory } from "@/lib/validations/property.schema";

interface PropertyFormProps {
  onSuccess?: () => void;
  defaultCity?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}

export default function PropertyForm({
  onSuccess,
  defaultCity = "lahore",
  initialData,
}: PropertyFormProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  // Parse initial area
  const initialArea = initialData?.area?.split(" ") ?? [];
  const initialAreaValue = initialArea[0] ?? "";
  const initialAreaUnit = initialArea.slice(1).join(" ") || "Marla";

  const [form, setForm] = useState({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    price: initialData?.price ? String(initialData.price) : "",
    province: initialData?.province ?? "punjab",
    city: initialData?.city ?? defaultCity,
    district: initialData?.district ?? "",
    locality: initialData?.locality ?? "",
    society: initialData?.society ?? "",
    location: initialData?.location ?? "",
    category: (initialData?.category ?? "homes") as PropertyCategory,
    type: initialData?.type ?? "house",
    purpose: initialData?.purpose ?? "For Sale",
    area: initialAreaValue,
    areaUnit: initialAreaUnit,
    beds: initialData?.beds ? String(initialData.beds) : "",
    baths: initialData?.baths ? String(initialData.baths) : "",
    furnishing: initialData?.furnishing ?? "",
    possessionStatus: initialData?.possessionStatus ?? "",
  });

  const [amenities, setAmenities] = useState<string[]>(
    initialData?.amenities ?? []
  );
  const [existingImages, setExistingImages] = useState<string[]>(
    initialData?.images ?? []
  );
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [verificationDocs, setVerificationDocs] = useState<UploadedDoc[]>(
    initialData?.verificationDocuments ?? []
  );

  // Filtered cities (province ke hisaab se)
  const citiesForProvince = useMemo(
    () => CITIES.filter((c) => c.province === form.province),
    [form.province]
  );

  // Filtered types (category ke hisaab se)
  const typesForCategory = useMemo(
    () => getTypesByCategory(form.category),
    [form.category]
  );

  // Category change pe type auto-reset
  useEffect(() => {
    if (!typesForCategory.find((t) => t.value === form.type)) {
      setForm((f) => ({ ...f, type: typesForCategory[0]?.value ?? "" }));
    }
  }, [typesForCategory, form.type]);

  const update = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length + newImages.length + existingImages.length > 10) {
      return setFormError("Max 10 images allowed in total.");
    }
    setNewImages((prev) => [...prev, ...files]);
    setNewImagePreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
    setFormError("");
  };

  const removeExistingImage = (index: number) =>
    setExistingImages((prev) => prev.filter((_, i) => i !== index));

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setErrors({});

    /* ---- Client validation ---- */
    const errs: Record<string, string> = {};
    if (!form.title.trim() || form.title.length < 10)
      errs.title = "Title must be at least 10 characters.";
    if (!form.description.trim() || form.description.length < 20)
      errs.description = "Description must be at least 20 characters.";
    if (!form.price || Number(form.price) <= 0)
      errs.price = "Enter a valid price.";
    if (!form.location.trim()) errs.location = "Location is required.";
    if (!form.area.trim()) errs.area = "Area is required.";
    if (existingImages.length === 0 && newImages.length === 0)
      errs.images = "At least one image is required.";

    if (Object.keys(errs).length > 0) return setErrors(errs);

    setIsLoading(true);

    try {
      /* ---- 1. Upload new images ---- */
      let uploadedUrls: string[] = [];
      if (newImages.length > 0) {
        const fd = new FormData();
        newImages.forEach((img) => fd.append("images", img));
        const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.success) {
          throw new Error(uploadData.error ?? "Image upload failed.");
        }
        uploadedUrls = uploadData.data.urls;
      }

      /* ---- 2. Combine images ---- */
      const finalImages = [...existingImages, ...uploadedUrls];

      /* ---- 3. Build payload ---- */
      const isPlots = form.category === "plots";

      const areaValueNum =
        form.area.trim() !== "" && !Number.isNaN(Number(form.area))
          ? Number(form.area)
          : undefined;

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        province: form.province || undefined,
        city: form.city.toLowerCase(),
        district: form.district.trim() || undefined,
        locality: form.locality.trim() || undefined,
        society: form.society.trim() || undefined,
        location: form.location.trim(),
        category: form.category,
        type: form.type.toLowerCase(),
        purpose: form.purpose,
        area: areaValueNum !== undefined
          ? `${areaValueNum} ${form.areaUnit}`.trim()
          : form.area.trim(),
        areaUnit: form.areaUnit || undefined,
        areaValue: areaValueNum,
        beds: !isPlots && form.beds ? Number(form.beds) : undefined,
        baths: !isPlots && form.baths ? Number(form.baths) : undefined,
        furnishing: form.furnishing || undefined,
        possessionStatus: form.possessionStatus || undefined,
        amenities,
        images: finalImages,
        verificationDocuments: verificationDocs.map((d) => ({
          type: d.type,
          url: d.url,
          uploadedAt: d.uploadedAt,
        })),
      };

      /* ---- 4. Save (POST/PATCH) ---- */
      const isEditMode = !!initialData;
      const url = isEditMode
        ? `/api/properties/${initialData._id}`
        : "/api/properties";
      const method = isEditMode ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Failed to save.");
      }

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
  const isAdmin = user?.role === "super_admin" || user?.role === "moderator";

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
        {/* Left column: basic info */}
        <div className="space-y-5">
          <h3 className="flex items-center gap-2 border-b border-neutral-100 pb-2 text-lg font-black text-ink">
            <FontAwesomeIcon icon={faHouse} className="h-4 w-4 text-brand-500" />{" "}
            Basic Info
          </h3>

          <div>
            <label className={labelClass}>Property Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="e.g. Modern 10 Marla House in DHA"
              className={inputClass(!!errors.title)}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Purpose *</label>
              <select
                value={form.purpose}
                onChange={(e) => update("purpose", e.target.value)}
                className={inputClass(false)}
              >
                {PURPOSES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category *</label>
              <select
                value={form.category}
                onChange={(e) =>
                  update("category", e.target.value as PropertyCategory)
                }
                className={inputClass(false)}
              >
                {PROPERTY_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property Type *</label>
              <select
                value={form.type}
                onChange={(e) => update("type", e.target.value)}
                className={inputClass(false)}
              >
                {typesForCategory.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Price (PKR) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                placeholder="e.g. 25000000"
                className={inputClass(!!errors.price)}
              />
              {form.price && Number(form.price) > 0 && (
                <p className="mt-1 text-xs font-bold text-brand-600">
                  ≈ {(Number(form.price) / 10000000).toFixed(2)} Crore
                </p>
              )}
              {errors.price && (
                <p className="mt-1 text-xs text-red-600">{errors.price}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right column: location + specs */}
        <div className="space-y-5">
          <h3 className="flex items-center gap-2 border-b border-neutral-100 pb-2 text-lg font-black text-ink">
            <FontAwesomeIcon
              icon={faLocationDot}
              className="h-4 w-4 text-brand-500"
            />{" "}
            Location & Specs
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Locality</label>
              <input
                type="text"
                value={form.locality}
                onChange={(e) => update("locality", e.target.value)}
                placeholder="e.g. DHA Phase 6"
                className={inputClass(false)}
              />
            </div>
            <div>
              <label className={labelClass}>Society</label>
              <input
                type="text"
                value={form.society}
                onChange={(e) => update("society", e.target.value)}
                placeholder="e.g. DHA"
                className={inputClass(false)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Address / Location *</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="e.g. Street 12, Phase 6"
              className={inputClass(!!errors.location)}
            />
            {errors.location && (
              <p className="mt-1 text-xs text-red-600">{errors.location}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Size *</label>
              <input
                type="number"
                value={form.area}
                onChange={(e) => update("area", e.target.value)}
                placeholder="10"
                className={inputClass(!!errors.area)}
              />
            </div>
            <div>
              <label className={labelClass}>Unit</label>
              <select
                value={form.areaUnit}
                onChange={(e) => update("areaUnit", e.target.value)}
                className={inputClass(false)}
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="w-1/2">
                <label className={labelClass}>Beds</label>
                <input
                  type="number"
                  value={form.beds}
                  onChange={(e) => update("beds", e.target.value)}
                  placeholder="4"
                  disabled={form.category === "plots"}
                  className={inputClass(false)}
                />
              </div>
              <div className="w-1/2">
                <label className={labelClass}>Baths</label>
                <input
                  type="number"
                  value={form.baths}
                  onChange={(e) => update("baths", e.target.value)}
                  placeholder="4"
                  disabled={form.category === "plots"}
                  className={inputClass(false)}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Furnishing</label>
              <select
                value={form.furnishing}
                onChange={(e) => update("furnishing", e.target.value)}
                className={inputClass(false)}
              >
                <option value="">Not specified</option>
                {FURNISHING_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Possession</label>
              <select
                value={form.possessionStatus}
                onChange={(e) => update("possessionStatus", e.target.value)}
                className={inputClass(false)}
              >
                <option value="">Not specified</option>
                {POSSESSION_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Description (full width) */}
        <div className="lg:col-span-2">
          <label className={labelClass}>Description *</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the property features, condition, nearby facilities..."
            className={`${inputClass(!!errors.description)} resize-none`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description}</p>
          )}
        </div>

        {/* Amenities */}
        <div className="lg:col-span-2">
          <label className={labelClass}>Amenities</label>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  amenities.includes(a)
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400"
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

              {/* Images */}
        <div className="lg:col-span-2">
          <label className={labelClass}>Property Images * (Max 10)</label>

          {/* Existing images (edit mode) */}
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
                    alt={`Property image ${idx + 1}`}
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

          {/* New image previews */}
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
                  <span className="absolute left-1 top-1 rounded bg-brand-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    NEW
                  </span>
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

          <label
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
              existingImages.length + newImages.length >= 10
                ? "cursor-not-allowed border-neutral-200 bg-neutral-50"
                : "border-neutral-300 bg-white hover:border-brand-400 hover:bg-brand-50/30"
            }`}
          >
            <FontAwesomeIcon icon={faImage} className="h-6 w-6 text-neutral-400" />
            <span className="text-sm font-medium text-neutral-600">
              Click to upload images
            </span>
            <span className="text-xs text-neutral-400">
              JPG, PNG, WebP — Max 10 images
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={existingImages.length + newImages.length >= 10}
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
          {errors.images && (
            <p className="mt-1 text-xs text-red-600">{errors.images}</p>
          )}
        </div>

        {/* Verification documents */}
        <div className="lg:col-span-2">
          <h3 className="mb-3 flex items-center gap-2 border-b border-neutral-100 pb-2 text-lg font-black text-ink">
            <FontAwesomeIcon
              icon={faShieldHalved}
              className="h-4 w-4 text-brand-500"
            />{" "}
            Verification Documents
          </h3>
          <VerificationUpload
            documents={verificationDocs}
            onChange={setVerificationDocs}
            disabled={isLoading}
          />
          {isAdmin && (
            <p className="mt-2 text-xs text-neutral-500">
              Admin mode: documents optional. Verification status manually set
              kar sakte ho.
            </p>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-neutral-100 pt-6 sm:flex-row">
        <p className="flex items-center gap-2 text-xs text-neutral-500">
          <FontAwesomeIcon icon={faCheckCircle} className="h-3.5 w-3.5 text-green-500" />
          Listing submit hone ke baad review ke liye jaayegi.
        </p>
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
              {initialData ? "Update Property" : "Publish Property"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}