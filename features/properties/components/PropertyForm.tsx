// FILE PATH: features/properties/components/PropertyForm.tsx   (REPLACE)
// Listing post / edit form (sab roles + admin). Ek waqt me ek step, 6 steps:
//   1 Property   2 Location + map   3 Details + condition   4 Price + title   5 Photos + video   6 Papers + submit
// Rules (server bhi yahi check karta hai): kam az kam 3 photos + 1 video, zaroori documents,
// aur zimmedari qubool karna. Admin ke liye ye 3 zaroori nahi.
// Options: lib/constants/listing-options.ts. Khane (inputs): listing/FormKit.tsx. Map: listing/LocationPicker.tsx.
"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowLeft,
  faArrowRight,
  faBed,
  faBriefcase,
  faBuilding,
  faBuildingUser,
  faCamera,
  faCheck,
  faCircleCheck,
  faCouch,
  faCow,
  faDoorOpen,
  faEgg,
  faFileLines,
  faFilePdf,
  faFileSignature,
  faFish,
  faGears,
  faHotel,
  faHouse,
  faHouseChimney,
  faIndustry,
  faKey,
  faLock,
  faMountainSun,
  faRing,
  faScrewdriverWrench,
  faSnowflake,
  faStairs,
  faStore,
  faTag,
  faTractor,
  faTrashCan,
  faTree,
  faUpload,
  faUtensils,
  faDrawPolygon,
  faVideo,
  faWarehouse,
  faWheatAwn,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Alert, Spinner, shrinkImage } from "@/features/auth/components/AuthUI";
import { AREA_UNITS, FURNISHING_OPTIONS, PROVINCES } from "@/lib/constants/dropdowns";
import { LISTING_DOC_SLOTS, OWNERSHIP_TYPES, missingListingDocs } from "@/lib/constants/listing-docs";
import {
  DECLARATION,
  DECLARATION_URDU,
  MAX_PHOTOS,
  MAX_VIDEO_MB,
  MIN_PHOTOS,
  SECTORS,
  SECTOR_LABEL,
  TYPES_BY_SECTOR,
  VIDEO_FILE_RE,
  VIDEO_LINK_RE,
  conditionLabel,
  conditionsFor,
  featuresFor,
  isVideoUrl,
  sectorOf,
  typeInfo,
  type Sector,
} from "@/lib/constants/listing-options";
import { DISTRICTS, citiesOf, districtsOf } from "@/lib/constants/pakistan-locations";
import { formatPkr } from "@/lib/formatters/currency";
import { Choice, Counter, MoneyField, Row, SelectField, TextField, Tick, fieldCls } from "./listing/FormKit";
import LocationPicker, { type Pin } from "./listing/LocationPicker";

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
interface Photo {
  key: string;
  url?: string;
  file?: File;
  preview?: string;
}

const STEPS: { label: string; title: string; urdu: string }[] = [
  { label: "Property", title: "What do you want to list?", urdu: "آپ کون سی پراپرٹی لگانا چاہتے ہیں؟" },
  { label: "Location", title: "Where is the property?", urdu: "پراپرٹی کہاں ہے؟" },
  { label: "Details", title: "Size and condition", urdu: "سائز اور حالت" },
  { label: "Price", title: "Price and description", urdu: "قیمت اور تفصیل" },
  { label: "Photos", title: "Photos and video", urdu: "تصاویر اور ویڈیو" },
  { label: "Papers", title: "Papers and submit", urdu: "کاغذات اور جمع کروائیں" },
];

const SECTOR_TILES: Record<Sector, { icon: IconDefinition; text: string }> = {
  residential: { icon: faHouseChimney, text: "House, flat, portion, plot" },
  commercial: { icon: faStore, text: "Shop, office, plaza" },
  agricultural: { icon: faWheatAwn, text: "Farm land, orchard, dairy" },
  industrial: { icon: faIndustry, text: "Factory, warehouse, mill" },
};

const TYPE_ICON: Record<string, IconDefinition> = {
  house: faHouse, flat: faBuilding, upper_portion: faStairs, lower_portion: faDoorOpen, duplex: faHouseChimney, penthouse: faBuildingUser, studio: faCouch,
  room: faBed, farm_house: faTree, residential_plot: faDrawPolygon, plot_file: faFileLines, plot_form: faFileSignature,
  shop: faStore, office: faBriefcase, showroom: faKey, building: faBuilding, hotel: faHotel, restaurant: faUtensils, hall: faRing, commercial_plot: faDrawPolygon,
  agricultural_land: faTractor, orchard: faTree, dairy_farm: faCow, poultry_farm: faEgg, fish_farm: faFish, barren_land: faMountainSun,
  factory: faIndustry, warehouse: faWarehouse, industrial_shed: faWarehouse, cold_storage: faSnowflake, mill: faGears, workshop: faScrewdriverWrench, industrial_plot: faDrawPolygon,
};

/** Kis field ki ghalti kis step par hai */
const STEP_OF: Record<string, number> = {
  type: 0, province: 1, district: 1, city: 1, location: 1, pin: 1, area: 2, condition: 2, price: 3, advanceAmount: 3, monthlyInstallment: 3, title: 3, description: 3, images: 4, video: 4, docs: 5, declaration: 5,
};

const num = (v: string) => {
  const n = Number(v);
  return v.trim() !== "" && Number.isFinite(n) ? n : undefined;
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const isPdfUrl = (u: string) => /\.pdf($|\?)/i.test(u) || u.includes("/raw/");
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** Purani listing me sirf city ho to us ka district aur province */
function placeOf(city: string): { province: string; district: string } | null {
  for (const [province, ds] of Object.entries(DISTRICTS))
    for (const [district, cs] of Object.entries(ds)) if (cs.some((c) => slug(c) === slug(city))) return { province, district };
  return null;
}

export default function PropertyForm({ onSuccess, defaultCity = "", initialData: d }: PropertyFormProps) {
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.role === "super_admin" || user?.role === "moderator";
  const isEdit = !!d;

  const [f, setF] = useState(() => {
    const type = str(d?.type).replace(/-/g, "_");
    const city = slug(str(d?.city) || defaultCity);
    const place = city ? placeOf(city) : null;
    const areaParts = str(d?.area).split(" ");
    return {
      purpose: str(d?.purpose) || "For Sale",
      sector: (d?.sector ?? sectorOf(type)) as Sector,
      type: type || "house",
      province: str(d?.province) || place?.province || "",
      district: str(d?.district) || place?.district || "",
      city,
      society: str(d?.society),
      block: str(d?.block),
      location: str(d?.location),
      unitNumber: str(d?.unitNumber),
      area: d?.areaValue !== undefined ? str(d.areaValue) : areaParts[0] ?? "",
      areaUnit: str(d?.areaUnit) || areaParts.slice(1).join(" ") || "Marla",
      condition: str(d?.propertyCondition),
      possession: d?.possessionStatus ? (/under|off/i.test(d.possessionStatus) ? "under_construction" : "ready") : "",
      beds: str(d?.beds),
      baths: str(d?.baths),
      kitchens: str(d?.kitchens),
      floors: str(d?.floors),
      yearBuilt: str(d?.yearBuilt),
      furnishing: str(d?.furnishing),
      price: str(d?.price),
      advanceAmount: str(d?.advanceAmount),
      monthlyInstallment: str(d?.monthlyInstallment),
      installmentMonths: str(d?.installmentMonths),
      securityDeposit: str(d?.securityDeposit),
      availableFrom: str(d?.availableFrom).slice(0, 10),
      title: str(d?.title),
      description: str(d?.description),
      videoUrl: str(d?.videoUrl),
      ownershipType: str(d?.ownershipType),
    };
  });
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(isEdit ? STEPS.length - 1 : 0);
  const [pin, setPin] = useState<Pin | null>(typeof d?.lat === "number" && typeof d?.lng === "number" ? { lat: d.lat, lng: d.lng } : null);
  const [titleTouched, setTitleTouched] = useState(isEdit);
  const [negotiable, setNegotiable] = useState<boolean>(!!d?.priceNegotiable);
  const [installments, setInstallments] = useState<boolean>(!!d?.installmentAvailable);
  const [amenities, setAmenities] = useState<string[]>(d?.amenities ?? []);
  const [images, setImages] = useState<Photo[]>((d?.images ?? []).map((u: string, i: number) => ({ key: `old-${i}`, url: u })));
  const [videoPct, setVideoPct] = useState<number | null>(null);
  const [videoLink, setVideoLink] = useState(VIDEO_LINK_RE.test(str(d?.videoUrl)));
  const [docs, setDocs] = useState<ListingDoc[]>(d?.verificationDocuments ?? []);
  const [docBusy, setDocBusy] = useState("");
  const [moreDocs, setMoreDocs] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const videoXhr = useRef<XMLHttpRequest | null>(null);

  /* ---------- nikli hui maloomat ---------- */
  const types = TYPES_BY_SECTOR[f.sector];
  const info = typeInfo(f.sector, f.type) ?? types[0];
  const isPlot = info.category === "plots";
  const isHome = info.category === "homes";
  const isRent = f.purpose === "For Rent";
  const isFile = f.type === "plot_file" || f.type === "plot_form";
  const conditions = conditionsFor(f.sector, info.category);
  const features = featuresFor(f.sector, info.category);
  // Owner / Investor aksar khud maalik hote hain, baaki roles aam taur par owner ki taraf se list karte hain
  const ownership = f.ownershipType || (user && !["owner", "buyer_tenant"].includes(user.role) ? "authorized" : "owner");
  const cities = useMemo(() => citiesOf(f.province, f.district), [f.province, f.district]);
  const cityLabel = cities.find((c) => slug(c) === f.city) ?? (f.city ? f.city.charAt(0).toUpperCase() + f.city.slice(1) : "");
  const provinceLabel = PROVINCES.find((p) => p.value === f.province)?.label ?? "";
  const place = [f.block, f.society].map((x) => x.trim()).filter(Boolean).join(", ");
  const suggestedTitle = [f.area && `${f.area} ${f.areaUnit}`, info.label.split(" / ")[0], isRent ? "for rent" : "for sale", (place || cityLabel) && `in ${[place, cityLabel].filter(Boolean).join(", ")}`]
    .filter(Boolean)
    .join(" ")
    .slice(0, 150);
  const title = titleTouched ? f.title : suggestedTitle;
  const missingDocs = isAdmin ? [] : missingListingDocs(docs, ownership);
  const hasVideo = !!f.videoUrl && isVideoUrl(f.videoUrl.trim());

  useEffect(() => () => videoXhr.current?.abort(), []);

  const set = (patch: Partial<typeof f>, clear: string[] = []) => {
    setF((p) => ({ ...p, ...patch }));
    if (clear.length) setErrors((e) => ({ ...e, ...Object.fromEntries(clear.map((k) => [k, ""])) }));
  };
  const pickType = (sector: Sector, type: string) => {
    const next = typeInfo(sector, type)!;
    const allowedC = conditionsFor(sector, next.category);
    const allowedF = featuresFor(sector, next.category);
    set({ sector, type, condition: allowedC.some((c) => c.value === f.condition) ? f.condition : "" }, ["condition"]);
    // Doosri qism ke features (jaise Tube Well) ghar ke saath na chale jayen
    if (sector !== f.sector || next.category !== info.category) setAmenities((a) => a.filter((x) => allowedF.includes(x)));
  };

  /** Jo user ne bhara hai us se seedhi si tafseel (kuch khud se nahi banata) */
  const writeDescription = () => {
    const some = (n: string, word: string) => (Number(n) > 0 ? `${n} ${word}${Number(n) === 1 ? "" : "s"}` : "");
    const rooms = [isHome && some(f.beds, "bedroom"), some(f.baths, "bathroom"), isHome && some(f.kitchens, "kitchen")].filter(Boolean).join(", ");
    const cond = conditionLabel(f.condition);
    set(
      {
        description: [
          `${suggestedTitle}.`,
          rooms && !isPlot ? `It has ${rooms}.` : "",
          cond ? `Condition: ${cond}.` : "",
          amenities.length ? `Features: ${amenities.join(", ")}.` : "",
          f.location.trim() ? `Address: ${[f.location.trim(), place, cityLabel].filter(Boolean).join(", ")}.` : "",
          "Contact us for a visit.",
        ]
          .filter(Boolean)
          .join(" "),
      },
      ["description"]
    );
  };

  /* ---------- checks ---------- */
  function check(): Record<string, string> {
    const e: Record<string, string> = {};
    if (!f.province) e.province = "Choose the province.";
    if (!f.district) e.district = "Choose the district.";
    if (!f.city) e.city = "Choose the city.";
    if (f.location.trim().length < 3) e.location = "Write the street or road name.";
    if (!pin) e.pin = "Place the pin on your property.";
    if (!(num(f.area) ?? 0)) e.area = "Write the size.";
    if (!f.condition && !isFile) e.condition = "Choose the condition.";
    if (!(num(f.price) ?? 0)) e.price = isRent ? "Write the monthly rent." : "Write the price.";
    if (!isRent && installments) {
      if (!num(f.advanceAmount)) e.advanceAmount = "Write the advance amount.";
      if (!num(f.monthlyInstallment)) e.monthlyInstallment = "Write the monthly instalment.";
    }
    if (title.trim().length < 10) e.title = "Title is too short. Write at least 10 letters.";
    if (f.description.trim().length < 20) e.description = "Write a little more, or press \"Write it for me\".";
    const minPhotos = isAdmin ? 1 : MIN_PHOTOS;
    if (images.length < minPhotos) e.images = `Add ${minPhotos - images.length} more ${minPhotos - images.length === 1 ? "photo" : "photos"}.`;
    if (videoPct !== null) e.video = "Please wait, your video is uploading.";
    else if (f.videoUrl && !hasVideo) e.video = "This link is not correct. Use YouTube, Facebook, Instagram or TikTok.";
    else if (!f.videoUrl && !isAdmin) e.video = "Add 1 video of the property.";
    if (missingDocs.length) e.docs = `Still needed: ${missingDocs.join(", ")}.`;
    if (!accepted && !isAdmin) e.declaration = "Please tick this box to continue.";
    return e;
  }

  const goTo = (n: number) => {
    setStep(n);
    setReached((r) => Math.max(r, n));
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const showErrors = (e: Record<string, string>) => {
    setErrors(e);
    setTimeout(() => document.querySelector("#listing-form [data-error=true]")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  };
  function next() {
    setFormError("");
    const mine = Object.fromEntries(Object.entries(check()).filter(([k]) => STEP_OF[k] === step));
    if (Object.keys(mine).length) return showErrors(mine);
    setErrors({});
    goTo(step + 1);
  }

  /* ---------- photos ---------- */
  function addPhotos(list: FileList | null) {
    const files = Array.from(list ?? []).filter((x) => x.type.startsWith("image/"));
    const room = MAX_PHOTOS - images.length;
    if (files.length > room) setFormError(`You can add up to ${MAX_PHOTOS} photos.`);
    setImages((p) => [...p, ...files.slice(0, room).map((file, i) => ({ key: `new-${Date.now()}-${i}`, file, preview: URL.createObjectURL(file) }))]);
    setErrors((e) => ({ ...e, images: "" }));
  }
  const removePhoto = (img: Photo) => {
    if (img.preview) URL.revokeObjectURL(img.preview);
    setImages((p) => p.filter((x) => x.key !== img.key));
  };
  const makeCover = (key: string) => setImages((p) => [...p.filter((x) => x.key === key), ...p.filter((x) => x.key !== key)]);

  /* ---------- video: browser se seedhi Cloudinary par ---------- */
  async function uploadVideo(file?: File) {
    if (!file) return;
    const fail = (m: string) => {
      setVideoPct(null);
      setErrors((e) => ({ ...e, video: m }));
    };
    if (!file.type.startsWith("video/")) return fail("Please choose a video file.");
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return fail(`This video is too big. Use a video up to ${MAX_VIDEO_MB} MB, about 1 minute.`);
    setErrors((e) => ({ ...e, video: "" }));
    setVideoPct(0);
    try {
      const res = await fetch("/api/upload/video", { method: "POST" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) return fail(json?.error ?? "Video upload failed. Try again.");
      const fd = new FormData();
      Object.entries(json.data.fields as Record<string, string | number>).forEach(([k, v]) => fd.append(k, String(v)));
      fd.append("file", file);
      const xhr = new XMLHttpRequest();
      videoXhr.current = xhr;
      xhr.open("POST", json.data.uploadUrl);
      xhr.upload.onprogress = (ev) => ev.lengthComputable && setVideoPct(Math.round((ev.loaded / ev.total) * 100));
      xhr.onerror = () => fail("Internet problem. Please try the video again.");
      xhr.onload = () => {
        let url = "";
        try {
          url = JSON.parse(xhr.responseText).secure_url ?? "";
        } catch {}
        if (xhr.status !== 200 || !url) return fail("Video upload failed. Try again, or paste a link.");
        setVideoPct(null);
        set({ videoUrl: url }, ["video"]);
      };
      xhr.send(fd);
    } catch {
      fail("Internet problem. Please try the video again.");
    }
  }

  /* ---------- documents (private) ---------- */
  async function uploadDoc(type: string, file?: File) {
    if (!file) return;
    if (file.type === "application/pdf" && file.size > 4 * 1024 * 1024) return setErrors((e) => ({ ...e, docs: "PDF must be 4 MB or smaller." }));
    setDocBusy(type);
    setErrors((e) => ({ ...e, docs: "" }));
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("file", await shrinkImage(file, 1800, 0.88));
      const res = await fetch("/api/properties/documents", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Upload failed. Try again.");
      setDocs((p) => [...p.filter((x) => x.type !== type), json.data.document]);
    } catch (e) {
      setErrors((x) => ({ ...x, docs: e instanceof Error ? e.message : "Upload failed. Try again." }));
    } finally {
      setDocBusy("");
    }
  }

  /* ---------- submit ---------- */
  async function submit() {
    setFormError("");
    const e = check();
    const first = Object.keys(e).sort((a, b) => STEP_OF[a] - STEP_OF[b])[0];
    if (first) {
      setFormError("Some details are missing. Please fill the red fields.");
      if (STEP_OF[first] !== step) goTo(STEP_OF[first]);
      return showErrors(e);
    }
    try {
      const finalImages: string[] = [];
      const pending = images.filter((i) => i.file).length;
      let n = 0;
      for (const img of images) {
        if (img.url) {
          finalImages.push(img.url);
          continue;
        }
        setSaving(`Uploading photo ${++n} of ${pending}`);
        const fd = new FormData();
        fd.append("images", await shrinkImage(img.file!, 1600, 0.85));
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) throw new Error(json?.error ?? "Photo upload failed.");
        finalImages.push(json.data.urls[0]);
        // Aage kuch fail ho to dobara submit par yehi photo dobara upload na ho
        setImages((p) => p.map((x) => (x.key === img.key ? { key: x.key, url: json.data.urls[0], preview: x.preview } : x)));
      }

      setSaving(isEdit ? "Saving" : "Sending");
      const area = num(f.area);
      const plan = !isRent && installments;
      const payload = {
        title: title.trim(),
        description: f.description.trim(),
        price: num(f.price),
        purpose: f.purpose,
        sector: f.sector,
        category: info.category,
        type: info.value,
        province: f.province,
        district: f.district,
        city: f.city,
        society: f.society.trim() || undefined,
        block: f.block.trim() || undefined,
        location: f.location.trim(),
        unitNumber: f.unitNumber.trim() || undefined,
        lat: pin?.lat,
        lng: pin?.lng,
        area: `${area} ${f.areaUnit}`,
        areaUnit: f.areaUnit,
        areaValue: area,
        propertyCondition: f.condition || undefined,
        possessionStatus: f.sector === "agricultural" ? undefined : f.possession || undefined,
        beds: isHome ? num(f.beds) : undefined,
        baths: !isPlot ? num(f.baths) : undefined,
        kitchens: isHome ? num(f.kitchens) : undefined,
        floors: !isPlot ? num(f.floors) : undefined,
        yearBuilt: !isPlot ? num(f.yearBuilt) : undefined,
        furnishing: !isPlot && f.sector !== "industrial" ? f.furnishing || undefined : undefined,
        priceNegotiable: negotiable,
        installmentAvailable: plan,
        advanceAmount: plan ? num(f.advanceAmount) : undefined,
        monthlyInstallment: plan ? num(f.monthlyInstallment) : undefined,
        installmentMonths: plan ? num(f.installmentMonths) : undefined,
        securityDeposit: isRent ? num(f.securityDeposit) : undefined,
        availableFrom: isRent && f.availableFrom ? f.availableFrom : undefined,
        videoUrl: f.videoUrl.trim() || undefined,
        ownershipType: ownership,
        amenities,
        images: finalImages,
        verificationDocuments: docs.map((x) => ({ type: x.type, url: x.url, uploadedAt: x.uploadedAt })),
        declarationAccepted: accepted,
      };
      const res = await fetch(isEdit ? `/api/properties/${d._id}` : "/api/properties", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not save the listing.");
      if (onSuccess) onSuccess();
      else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the listing.");
      setSaving("");
    }
  }

  /* ---------------- document ka khana ---------------- */
  const docCard = (slot: (typeof LISTING_DOC_SLOTS)[number]) => {
    const doc = docs.find((x) => x.type === slot.type);
    const loading = docBusy === slot.type;
    const pdf = doc ? doc.isPdf ?? isPdfUrl(doc.url) : false;
    return (
      <li key={slot.type} className={`group relative flex items-center gap-4 rounded-xl border-[1.5px] p-3.5 transition-colors ${doc ? "border-emerald-600 bg-emerald-50" : "border-dashed border-neutral-500 bg-white hover:border-brand-500 hover:bg-brand-50"}`}>
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg ${doc ? "bg-white" : "bg-neutral-100 text-neutral-700 group-hover:bg-white group-hover:text-brand-600"}`}>
          {loading ? (
            <Spinner className="text-brand-600" />
          ) : doc && !pdf ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={doc.url} alt="" className="h-full w-full object-cover" />
          ) : (
            <FontAwesomeIcon icon={doc ? faFilePdf : faUpload} className={`!h-5 ${doc ? "text-red-600" : ""}`} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-bold text-ink">{slot.label}</span>
          <span className="block text-[14px] leading-snug text-neutral-600">{loading ? "Uploading..." : doc ? "Uploaded. Tap to change" : slot.hint}</span>
        </span>
        <input
          type="file"
          aria-label={`Upload ${slot.label}`}
          accept="image/jpeg,image/png,image/webp,application/pdf"
          disabled={!!docBusy || !!saving}
          onChange={(e) => {
            uploadDoc(slot.type, e.target.files?.[0]);
            e.target.value = "";
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        {doc && (
          <button type="button" aria-label={`Remove ${slot.label}`} onClick={() => setDocs((p) => p.filter((x) => x.type !== slot.type))} className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-neutral-600 hover:bg-white hover:text-red-700">
            <FontAwesomeIcon icon={faTrashCan} className="!h-4" />
          </button>
        )}
      </li>
    );
  };
  const need = (s: (typeof LISTING_DOC_SLOTS)[number]) => s.need !== "optional" && (s.need !== "authorized" || ownership === "authorized");
  const optionalDocs = LISTING_DOC_SLOTS.filter((s) => s.need === "optional" && (!s.buildingOnly || !isPlot));

  /* ---------------- 6 steps ---------------- */
  const screens: (() => ReactNode)[] = [
    /* 1. Property */
    () => (
      <>
        <Row label="I want to">
          <div role="radiogroup" aria-label="Purpose" className="grid grid-cols-2 gap-3">
            <Choice big on={!isRent} label="Sell" text="Sell my property" icon={faTag} onClick={() => set({ purpose: "For Sale" })} />
            <Choice big on={isRent} label="Rent out" text="Give it on rent" icon={faKey} onClick={() => set({ purpose: "For Rent" })} />
          </div>
        </Row>
        <Row label="Kind of property">
          <div role="radiogroup" aria-label="Kind of property" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {SECTORS.map((s) => (
              <Choice key={s} big on={f.sector === s} label={SECTOR_LABEL[s]} text={SECTOR_TILES[s].text} icon={SECTOR_TILES[s].icon} onClick={() => f.sector !== s && pickType(s, TYPES_BY_SECTOR[s][0].value)} />
            ))}
          </div>
        </Row>
        <Row label={`${SECTOR_LABEL[f.sector]} type`}>
          <div role="radiogroup" aria-label="Property type" className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 lg:grid-cols-3">
            {types.map((t) => (
              <Choice key={t.value} on={f.type === t.value} label={t.label} icon={TYPE_ICON[t.value]} onClick={() => pickType(f.sector, t.value)} />
            ))}
          </div>
        </Row>
      </>
    ),

    /* 2. Location */
    () => (
      <>
        <div className="grid gap-5 sm:grid-cols-3">
          <Row id="province" label="Province" error={errors.province}>
            <SelectField
              id="province"
              value={f.province}
              placeholder="Choose"
              options={PROVINCES}
              error={errors.province}
              onValue={(v) => {
                const ds = districtsOf(v);
                const only = ds.length === 1 ? ds[0] : "";
                const cs = only ? citiesOf(v, only) : [];
                set({ province: v, district: only, city: cs.length === 1 ? slug(cs[0]) : "" }, ["province", "district", "city"]);
              }}
            />
          </Row>
          <Row id="district" label="District" error={errors.district}>
            <SelectField
              id="district"
              value={f.district}
              placeholder="Choose"
              disabled={!f.province}
              options={districtsOf(f.province).map((x) => ({ value: x, label: x }))}
              error={errors.district}
              onValue={(v) => {
                const cs = citiesOf(f.province, v);
                set({ district: v, city: cs.length === 1 ? slug(cs[0]) : "" }, ["district", "city"]);
              }}
            />
          </Row>
          <Row id="city" label="City" error={errors.city}>
            <SelectField id="city" value={f.city} placeholder="Choose" disabled={!f.district} options={cities.map((c) => ({ value: slug(c), label: c }))} error={errors.city} onValue={(v) => set({ city: v }, ["city"])} />
          </Row>
          <Row id="society" label={f.sector === "agricultural" ? "Village or area" : "Society or area"} optional className="sm:col-span-2">
            <TextField id="society" value={f.society} onValue={(v) => set({ society: v })} placeholder={f.sector === "agricultural" ? "For example, Chak 45" : "For example, DHA, Bahria Town, G-15"} maxLength={120} />
          </Row>
          <Row id="block" label="Block or phase" optional>
            <TextField id="block" value={f.block} onValue={(v) => set({ block: v })} placeholder="Block C" maxLength={80} />
          </Row>
          <Row id="location" label="Street or road" error={errors.location} className="sm:col-span-2">
            <TextField id="location" value={f.location} onValue={(v) => set({ location: v }, ["location"])} placeholder="For example, Street 12, Main Boulevard" maxLength={200} error={errors.location} />
          </Row>
          <Row id="unitNumber" label={isPlot ? "Plot number" : "House or shop number"} optional>
            <TextField id="unitNumber" value={f.unitNumber} onValue={(v) => set({ unitNumber: v })} placeholder="214" maxLength={40} />
          </Row>
        </div>
        <p className="-mt-2 flex items-center gap-2 text-[14px] text-neutral-600">
          <FontAwesomeIcon icon={faLock} className="!h-3" />
          The number is private. Only our team can see it.
        </p>
        <Row label="Exact place on the map">
          <LocationPicker
            address={{ street: f.location.trim(), block: f.block.trim(), society: f.society.trim(), district: f.district, city: cityLabel, province: provinceLabel }}
            pin={pin}
            onPin={(p) => {
              setPin(p);
              setErrors((e) => ({ ...e, pin: "" }));
            }}
            error={errors.pin}
          />
        </Row>
      </>
    ),

    /* 3. Details */
    () => (
      <>
        <Row id="area" label="Size" error={errors.area}>
          <div className="flex max-w-md gap-3">
            <TextField id="area" inputMode="decimal" value={f.area} onValue={(v) => set({ area: v.replace(/[^\d.]/g, "").slice(0, 9) }, ["area"])} placeholder="10" error={errors.area} className="min-w-0 flex-1 !text-[18px] !font-bold" />
            <div className="w-36 shrink-0">
              <SelectField id="areaUnit" label="Unit" value={f.areaUnit} onValue={(v) => set({ areaUnit: v })} options={AREA_UNITS} />
            </div>
          </div>
        </Row>

        {!isPlot && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {isHome && <Counter label="Bedrooms" value={f.beds} onValue={(v) => set({ beds: v })} />}
            <Counter label="Bathrooms" value={f.baths} onValue={(v) => set({ baths: v })} />
            {isHome && <Counter label="Kitchens" value={f.kitchens} onValue={(v) => set({ kitchens: v })} max={10} />}
            <Counter label="Floors" value={f.floors} onValue={(v) => set({ floors: v })} max={99} />
          </div>
        )}

        <Row label="Property condition" optional={isFile} error={errors.condition}>
          <div role="radiogroup" aria-label="Property condition" className="grid gap-3 min-[440px]:grid-cols-2 lg:grid-cols-3">
            {conditions.map((c) => (
              <Choice key={c.value} on={f.condition === c.value} label={c.label} text={c.text} onClick={() => set({ condition: c.value }, ["condition"])} />
            ))}
          </div>
        </Row>

        {f.sector !== "agricultural" && (
          <Row label="Possession" optional>
            <div role="radiogroup" aria-label="Possession" className="grid gap-3 min-[440px]:grid-cols-2">
              <Choice on={f.possession === "ready"} label="Ready now" text="Buyer can take it now" onClick={() => set({ possession: f.possession === "ready" ? "" : "ready" })} />
              <Choice on={f.possession === "under_construction"} label="Not ready yet" text="Possession will come later" onClick={() => set({ possession: f.possession === "under_construction" ? "" : "under_construction" })} />
            </div>
          </Row>
        )}

        {!isPlot && f.sector !== "industrial" && (
          <Row label="Furniture" optional>
            <div role="radiogroup" aria-label="Furniture" className="grid gap-3 min-[440px]:grid-cols-3">
              {FURNISHING_OPTIONS.map((o) => (
                <Choice key={o.value} on={f.furnishing === o.value} label={{ unfurnished: "No furniture", semi_furnished: "Some furniture", furnished: "Full furniture" }[o.value]} onClick={() => set({ furnishing: f.furnishing === o.value ? "" : o.value })} />
              ))}
            </div>
          </Row>
        )}

        {!isPlot && (
          <Row id="yearBuilt" label="Year built" optional>
            <TextField id="yearBuilt" inputMode="numeric" value={f.yearBuilt} onValue={(v) => set({ yearBuilt: v.replace(/\D/g, "").slice(0, 4) })} placeholder="2018" className="!w-40" />
          </Row>
        )}

        <Row label="What does it have?" optional>
          <div className="grid grid-cols-1 gap-2.5 min-[440px]:grid-cols-2 lg:grid-cols-3">
            {[...features, ...amenities.filter((a) => !features.includes(a))].map((a) => (
              <Tick key={a} on={amenities.includes(a)} label={a} onClick={() => setAmenities((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]))} />
            ))}
          </div>
        </Row>
      </>
    ),

    /* 4. Price */
    () => (
      <>
        <div className="grid gap-5 sm:grid-cols-2">
          <Row id="price" label={isRent ? "Rent for 1 month" : "Total price"} error={errors.price}>
            <MoneyField id="price" value={f.price} onValue={(v) => set({ price: v }, ["price"])} error={errors.price} placeholder={isRent ? "85,000" : "2,50,00,000"} suffix={isRent ? "per month" : ""} />
          </Row>
          {isRent && (
            <>
              <Row id="securityDeposit" label="Security deposit" optional>
                <MoneyField id="securityDeposit" value={f.securityDeposit} onValue={(v) => set({ securityDeposit: v })} placeholder="1,70,000" />
              </Row>
              <Row id="availableFrom" label="Available from" optional>
                <TextField id="availableFrom" type="date" value={f.availableFrom} onValue={(v) => set({ availableFrom: v })} />
              </Row>
            </>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Tick on={negotiable} label="Price can be discussed" onClick={() => setNegotiable(!negotiable)} />
          {!isRent && <Tick on={installments} label="Buyer can pay in instalments" onClick={() => setInstallments(!installments)} />}
        </div>
        {!isRent && installments && (
          <div className="grid gap-5 sm:grid-cols-3">
            <Row id="advanceAmount" label="Advance" error={errors.advanceAmount}>
              <MoneyField id="advanceAmount" value={f.advanceAmount} onValue={(v) => set({ advanceAmount: v }, ["advanceAmount"])} error={errors.advanceAmount} />
            </Row>
            <Row id="monthlyInstallment" label="Every month" error={errors.monthlyInstallment}>
              <MoneyField id="monthlyInstallment" value={f.monthlyInstallment} onValue={(v) => set({ monthlyInstallment: v }, ["monthlyInstallment"])} error={errors.monthlyInstallment} />
            </Row>
            <Row id="installmentMonths" label="For how many months" optional>
              <TextField id="installmentMonths" inputMode="numeric" value={f.installmentMonths} onValue={(v) => set({ installmentMonths: v.replace(/\D/g, "").slice(0, 3) })} placeholder="36" />
            </Row>
          </div>
        )}
        <Row id="title" label="Title" error={errors.title} hint={titleTouched ? undefined : "We wrote this for you. You can change it."}>
          <TextField
            id="title"
            value={title}
            onValue={(v) => {
              setTitleTouched(true);
              set({ title: v }, ["title"]);
            }}
            maxLength={150}
            error={errors.title}
          />
        </Row>
        <Row id="description" label="Description" error={errors.description}>
          <textarea id="description" rows={5} maxLength={5000} value={f.description} onChange={(e) => set({ description: e.target.value }, ["description"])} placeholder="Tell buyers about the property and what is near it." className={`${fieldCls(errors.description)} resize-y py-3 leading-relaxed`} />
          <button type="button" onClick={writeDescription} className="mt-2.5 inline-flex h-11 items-center rounded-lg border-[1.5px] border-brand-500 bg-white px-5 text-[15px] font-bold text-brand-700 transition-colors hover:bg-brand-500 hover:text-white">
            Write it for me
          </button>
        </Row>
      </>
    ),

    /* 5. Photos + video */
    () => (
      <>
        <Row label={isAdmin ? "Photos" : `Photos (at least ${MIN_PHOTOS})`} error={errors.images} hint="The first photo is the main photo. Take them in daylight.">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img, i) => (
              <li key={img.key} className="relative aspect-[4/3] overflow-hidden rounded-xl border-[1.5px] border-neutral-400 bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.preview ?? img.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 ? (
                  <span className="absolute bottom-2 left-2 rounded-md bg-brand-500 px-2.5 py-1 text-[13px] font-bold text-white">Main photo</span>
                ) : (
                  <button type="button" onClick={() => makeCover(img.key)} className="absolute bottom-2 left-2 rounded-md bg-ink/80 px-2.5 py-1 text-[13px] font-bold text-white transition-colors hover:bg-brand-500">
                    Make main
                  </button>
                )}
                <button type="button" onClick={() => removePhoto(img)} aria-label={`Remove photo ${i + 1}`} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-ink/80 text-white transition-colors hover:bg-red-600">
                  <FontAwesomeIcon icon={faXmark} className="!h-4" />
                </button>
              </li>
            ))}
            {images.length < MAX_PHOTOS &&
              Array.from({ length: Math.max(1, MIN_PHOTOS - images.length) }, (_, i) => (
                <li key={`add-${i}`}>
                  <button
                    type="button"
                    onClick={() => photoInput.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      addPhotos(e.dataTransfer.files);
                    }}
                    className={`group flex aspect-[4/3] w-full flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed bg-white text-[15px] font-bold text-ink transition-[border-color,background-color] hover:border-brand-500 hover:bg-brand-50 ${errors.images ? "border-red-500" : "border-neutral-500"}`}
                  >
                    <FontAwesomeIcon icon={faCamera} className="!h-7 text-neutral-700 transition-transform duration-200 group-hover:scale-110 group-hover:text-brand-600" />
                    {images.length + i < MIN_PHOTOS ? `Photo ${images.length + i + 1}` : "Add more"}
                  </button>
                </li>
              ))}
          </ul>
        </Row>
        <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          aria-label="Choose photos"
          onChange={(e) => {
            addPhotos(e.target.files);
            e.target.value = "";
          }}
        />

        <Row label="Video (1 required)" error={errors.video} hint={hasVideo ? undefined : `Walk through the property and record about 1 minute. Up to ${MAX_VIDEO_MB} MB.`}>
          {hasVideo && !videoLink ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <video src={f.videoUrl} controls preload="metadata" className="aspect-video w-full rounded-xl border-[1.5px] border-neutral-400 bg-black sm:w-80" />
              <button type="button" onClick={() => set({ videoUrl: "" })} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border-[1.5px] border-neutral-400 bg-white px-4 text-[15px] font-bold text-ink hover:border-red-600 hover:text-red-700">
                <FontAwesomeIcon icon={faTrashCan} className="!h-3.5" /> Remove video
              </button>
            </div>
          ) : videoPct !== null ? (
            <div className="rounded-xl border-[1.5px] border-brand-500 bg-brand-50 p-5">
              <div className="flex items-center justify-between text-[15px] font-bold text-ink">
                <span>Uploading video. Please do not close this page.</span>
                <span>{videoPct}%</span>
              </div>
              <div role="progressbar" aria-valuenow={videoPct} aria-valuemin={0} aria-valuemax={100} aria-label="Video upload" className="mt-3 h-3 overflow-hidden rounded-full bg-white">
                <div className="h-full bg-brand-500 transition-[width]" style={{ width: `${videoPct}%` }} />
              </div>
              <button
                type="button"
                onClick={() => {
                  videoXhr.current?.abort();
                  setVideoPct(null);
                }}
                className="mt-3 text-[15px] font-bold text-red-700 underline underline-offset-4"
              >
                Stop
              </button>
            </div>
          ) : videoLink ? (
            <TextField id="videoUrl" type="url" inputMode="url" aria-label="Video link" value={f.videoUrl} onValue={(v) => set({ videoUrl: v }, ["video"])} placeholder="Paste the video link here" maxLength={400} error={errors.video} />
          ) : (
            <button
              type="button"
              onClick={() => videoInput.current?.click()}
              className={`group flex w-full items-center justify-center gap-4 rounded-xl border-2 border-dashed bg-white px-4 py-9 text-[16px] font-bold text-ink transition-colors hover:border-brand-500 hover:bg-brand-50 ${errors.video ? "border-red-500" : "border-neutral-500"}`}
            >
              <FontAwesomeIcon icon={faVideo} className="!h-7 text-neutral-700 transition-transform duration-200 group-hover:scale-110 group-hover:text-brand-600" />
              Add video from phone
            </button>
          )}
        </Row>
        <input
          ref={videoInput}
          type="file"
          accept="video/*"
          className="sr-only"
          aria-label="Choose video"
          onChange={(e) => {
            uploadVideo(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {videoPct === null && !(hasVideo && VIDEO_FILE_RE.test(f.videoUrl)) && (
          <button
            type="button"
            onClick={() => {
              setVideoLink(!videoLink);
              set({ videoUrl: "" }, ["video"]);
            }}
            className="-mt-3 self-start text-[15px] font-bold text-brand-700 underline underline-offset-4"
          >
            {videoLink ? "Upload from phone instead" : "I have a YouTube, Facebook or TikTok link"}
          </button>
        )}
      </>
    ),

    /* 6. Papers + submit */
    () => (
      <>
        <Row label="Who owns this property?">
          <div role="radiogroup" aria-label="Ownership" className="grid gap-3 sm:grid-cols-2">
            {OWNERSHIP_TYPES.map((o) => (
              <Choice key={o.value} on={ownership === o.value} label={o.label} text={o.text} onClick={() => set({ ownershipType: o.value }, ["docs"])} />
            ))}
          </div>
        </Row>
        <Row
          label={isAdmin ? "Papers (optional for admin)" : "Required papers"}
          error={errors.docs}
          hint={
            <>
              <FontAwesomeIcon icon={faLock} className="mr-2 !h-3" />
              Papers are private. Only our team can open them. Photo or PDF, up to 4 MB.
            </>
          }
        >
          <ul className="grid gap-3 sm:grid-cols-2">{LISTING_DOC_SLOTS.filter(need).map(docCard)}</ul>
          <p className="mt-3 text-[14px] text-neutral-700">For ownership, upload one: ownership proof or allotment letter.</p>
        </Row>
        <div>
          <button type="button" aria-expanded={moreDocs} onClick={() => setMoreDocs(!moreDocs)} className="text-[15px] font-bold text-brand-700 underline underline-offset-4">
            {moreDocs ? "Hide more papers" : `Add more papers (${optionalDocs.map((s) => s.label).slice(0, 3).join(", ")} and others)`}
          </button>
          {moreDocs && <ul className="mt-4 grid gap-3 sm:grid-cols-2">{optionalDocs.map(docCard)}</ul>}
        </div>

        {/* Bheje jane se pehle ek nazar */}
        <div className="flex flex-col gap-4 rounded-xl border-[1.5px] border-neutral-400 bg-white p-4 sm:flex-row sm:items-center">
          {images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[0].preview ?? images[0].url} alt="" className="h-40 w-full rounded-lg object-cover sm:h-24 sm:w-36" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[18px] font-extrabold text-brand-700">
              {num(f.price) ? `PKR ${formatPkr(num(f.price)!)}` : "Price missing"}
              {isRent && " per month"}
            </p>
            <p className="mt-0.5 text-[16px] font-bold leading-snug text-ink">{title}</p>
            <p className="mt-1 text-[14.5px] text-neutral-700">{[conditionLabel(f.condition), `${images.length} photos`, hasVideo ? "1 video" : "no video"].filter(Boolean).join(", ")}</p>
          </div>
          <button type="button" onClick={() => goTo(0)} className="self-start text-[15px] font-bold text-brand-700 underline underline-offset-4 sm:self-center">
            Change
          </button>
        </div>

        {!isAdmin && (
          <div data-error={errors.declaration ? "true" : undefined}>
            <label className={`flex cursor-pointer items-start gap-4 rounded-xl border-[1.5px] p-4 transition-colors sm:p-5 ${errors.declaration ? "border-red-500 bg-red-50" : accepted ? "border-brand-500 bg-brand-50" : "border-neutral-500 bg-white hover:border-brand-500"}`}>
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => {
                  setAccepted(e.target.checked);
                  setErrors((x) => ({ ...x, declaration: "" }));
                }}
                className="mt-1 h-6 w-6 shrink-0 cursor-pointer accent-brand-500"
              />
              <span>
                <span className="block text-[16px] font-bold text-ink">Declaration of responsibility</span>
                <span className="mt-1.5 block text-[15px] leading-relaxed text-neutral-800">{DECLARATION}</span>
                <span lang="ur" dir="rtl" className="urdu mt-3 block text-[16px] text-neutral-900">
                  {DECLARATION_URDU}
                </span>
              </span>
            </label>
            {errors.declaration && (
              <p role="alert" className="mt-2 text-[14px] font-semibold text-red-700">
                {errors.declaration}
              </p>
            )}
          </div>
        )}
      </>
    ),
  ];

  const last = step === STEPS.length - 1;
  const busy = !!saving;

  return (
    <form
      id="listing-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        if (last) submit();
        else next();
      }}
      className="max-w-5xl"
    >
      <div ref={top} className="scroll-mt-20" />

      {/* Steps */}
      <ol className="mb-5 grid grid-cols-6 gap-1.5 sm:gap-2">
        {STEPS.map((s, i) => {
          const now = i === step;
          const done = i < step || (i <= reached && !now);
          return (
            <li key={s.label}>
              <button type="button" disabled={i > reached || busy} aria-current={now ? "step" : undefined} onClick={() => goTo(i)} className="group w-full text-left disabled:cursor-default">
                <span className={`block h-2 rounded-full transition-colors duration-300 ${now || i < step ? "bg-brand-500" : done ? "bg-brand-200" : "bg-ink/15"}`} />
                <span className={`mt-2 hidden items-center gap-1.5 text-[14.5px] font-bold sm:flex ${now ? "text-ink" : "text-neutral-600"} ${done ? "group-hover:text-brand-700" : ""}`}>
                  {i < step && <FontAwesomeIcon icon={faCheck} className="!h-3 text-brand-600" />}
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="rounded-3xl border border-white bg-white/80 shadow-[0_24px_60px_-40px_rgba(15,19,17,0.5)]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/10 px-5 py-5 sm:px-8">
          <div>
            <p className="text-[14px] font-semibold text-brand-700">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-ink sm:text-[26px]">{STEPS[step].title}</h2>
          </div>
          <p lang="ur" dir="rtl" className="urdu text-[18px] text-neutral-800">
            {STEPS[step].urdu}
          </p>
        </div>

        <div className="flex flex-col gap-8 px-5 py-6 sm:px-8 sm:py-8">
          {formError && <Alert>{formError}</Alert>}
          {screens[step]()}
        </div>

        <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 rounded-b-3xl border-t border-ink/10 bg-white px-5 py-4 sm:px-8">
          {step > 0 ? (
            <button type="button" disabled={busy} onClick={() => goTo(step - 1)} className="inline-flex h-[52px] items-center gap-2.5 rounded-xl border-[1.5px] border-neutral-400 bg-white px-5 text-[16px] font-bold text-ink transition-colors hover:border-ink disabled:opacity-50">
              <FontAwesomeIcon icon={faArrowLeft} className="!h-3.5" /> Back
            </button>
          ) : (
            <span />
          )}
          <button type="submit" disabled={busy} className="inline-flex h-[52px] items-center justify-center gap-3 rounded-xl bg-brand-500 px-7 text-[16px] font-bold text-white transition-colors hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 disabled:opacity-70 sm:min-w-[200px]">
            {busy ? (
              <>
                <Spinner /> {saving}
              </>
            ) : last ? (
              <>
                <FontAwesomeIcon icon={faCircleCheck} className="!h-4" />
                {isAdmin ? (isEdit ? "Save changes" : "Publish listing") : "Submit listing"}
              </>
            ) : (
              <>
                Next <FontAwesomeIcon icon={faArrowRight} className="!h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
      <p className="mt-4 text-center text-[14.5px] text-neutral-700">{isAdmin ? "Listings posted by admins go live straight away." : "Our team checks every listing before it goes live."}</p>
    </form>
  );
}