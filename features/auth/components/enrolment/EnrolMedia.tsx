// FILE PATH: features/auth/components/enrolment/EnrolMedia.tsx   (REPLACE)
// Profile picture (khud passport size + blue background). Button ka naam "Upload photo".
// CNIC front / back aur business documents ke parts bhi yahan hain (enrollment form ab inhen nahi dikhata, dashboard / doosri jagah ke liye rakhe hain).
"use client";

import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCamera,
  faCircleCheck,
  faFileArrowUp,
  faFileImage,
  faFilePdf,
  faIdCard,
  faTrashCan,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { compressImage, passportPhoto, readCnic, type CnicData } from "./imageTools";

const MAX_BYTES = 12 * 1024 * 1024;

/* ---------------- Passport photo ---------------- */

export function PassportPhotoField({
  value,
  onChange,
  error,
  onRemove,
  busy: outerBusy,
}: {
  /** Passport JPEG dataURL (ya dashboard me saved photo ka URL) */
  value: string;
  onChange: (dataUrl: string) => void;
  error?: string;
  /** Cross dabane par. Na diya ho to value "" kar di jati hai. */
  onRemove?: () => void;
  /** Bahar se (jaise dashboard upload) chal raha kaam */
  busy?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const original = useRef<File | null>(null);
  const [working, setWorking] = useState(false);
  const [blue, setBlue] = useState(true);
  const [note, setNote] = useState("");
  const busy = working || !!outerBusy;

  const run = async (file: File, useBlue: boolean) => {
    setWorking(true);
    setNote("");
    try {
      const r = await passportPhoto(file, useBlue);
      onChange(r.dataUrl);
      if (!r.faceFound) setNote("We could not find your face clearly. Please use a front facing photo.");
      else if (r.lowRes) setNote("This photo was taken from far away, so it looks a little soft. A closer photo looks sharper.");
      else if (useBlue && !r.blueApplied) setNote("We could not change the background on this device. A photo with a plain wall works best.");
    } catch {
      setNote("This photo could not be read. Please try another JPG or PNG photo.");
    } finally {
      setWorking(false);
    }
  };

  const onFile = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setNote("Please choose a photo (JPG or PNG).");
    if (f.size > MAX_BYTES) return setNote("This photo is too large. Please use one under 12MB.");
    original.current = f;
    run(f, blue);
  };

  const remove = () => {
    original.current = null;
    setNote("");
    if (input.current) input.current.value = "";
    if (onRemove) onRemove();
    else onChange("");
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => !value && input.current?.click()}
          aria-label={value ? "Your profile picture" : "Upload photo"}
          tabIndex={value ? -1 : 0}
          className={`group relative flex h-[112px] w-[87px] items-center justify-center overflow-hidden border-2 transition-colors duration-300 ${
            value ? "cursor-default border-transparent" : error ? "border-dashed border-red-500 bg-red-50/40" : "border-dashed border-[#8f8f8f] bg-white hover:border-brand-500 hover:bg-brand-50/50"
          }`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Your passport photo" className="h-full w-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1.5 text-neutral-700 group-hover:text-brand-600">
              <FontAwesomeIcon icon={faCamera} className="h-5 w-5" />
              <span className="text-center text-[11px] font-semibold leading-tight">Upload photo</span>
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/80">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
            </span>
          )}
        </button>
        {value && !busy && (
          <button
            type="button"
            onClick={remove}
            aria-label="Remove photo"
            title="Remove photo"
            className="absolute -right-2.5 -top-2.5 z-[1] flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white shadow-[0_4px_10px_rgba(0,0,0,0.35)] ring-2 ring-white transition-colors duration-300 hover:bg-red-600"
          >
            <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-bold text-ink">Profile Picture</p>
        <p className="mt-0.5 text-[13px] leading-snug text-neutral-800">Any clear photo. We make it passport size with a blue background.</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {!value && (
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="inline-flex h-9 items-center gap-2 bg-ink px-3.5 text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-brand-500 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faCamera} className="h-3 w-3" />
              Upload photo
            </button>
          )}
          {value && original.current && (
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-[#8f8f8f] px-3 text-[13px] font-semibold text-ink transition-colors duration-300 hover:border-brand-500">
              <input
                type="checkbox"
                checked={blue}
                onChange={(e) => {
                  setBlue(e.target.checked);
                  if (original.current) run(original.current, e.target.checked);
                }}
                className="h-4 w-4 accent-[#2b67c6]"
              />
              <FontAwesomeIcon icon={faWandMagicSparkles} className="h-3 w-3 text-[#2b67c6]" />
              Blue background
            </label>
          )}
        </div>
        {busy && <p className="mt-1.5 text-[12.5px] font-medium text-brand-700">{working ? "Making your passport photo..." : "Saving your photo..."}</p>}
        {(error || note) && !busy && <p className={`mt-1.5 text-[12.5px] font-medium ${error ? "text-red-700" : "text-amber-800"}`}>{error || note}</p>}
      </div>

      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? undefined)} />
    </div>
  );
}

/* ---------------- CNIC front / back ---------------- */

function CnicSlot({
  side,
  value,
  onChange,
  error,
  busy,
}: {
  side: "Front" | "Back";
  value: string;
  onChange: (dataUrl: string, file?: File) => void;
  error?: string;
  busy?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        aria-label={`${value ? "Change" : "Upload"} CNIC ${side.toLowerCase()} photo`}
        className={`group relative flex h-24 w-full cursor-pointer sm:h-28 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-all duration-200 ${
          error ? "border-red-400 bg-red-50/40" : value ? "border-transparent" : "border-neutral-300 bg-white hover:border-brand-500 hover:bg-brand-50/50"
        }`}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={`CNIC ${side.toLowerCase()}`} className="h-full w-full object-cover" />
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">
              <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5 text-emerald-400" /> {side}
            </span>
            <button
              type="button"
              aria-label={`Remove CNIC ${side.toLowerCase()}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-neutral-700 hover:text-red-600"
            >
              <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
            </button>
          </>
        ) : (
          <span className="flex flex-col items-center gap-1.5 text-neutral-500 group-hover:text-brand-600">
            <FontAwesomeIcon icon={faIdCard} className="h-5 w-5" />
            <span className="text-[13px] font-semibold">CNIC {side.toLowerCase()}</span>
            <span className="text-[11px]">Tap to upload</span>
          </span>
        )}
        {busy && (
          <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-ink/85 px-3 py-1.5 text-[12px] font-semibold text-white">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
            Reading your CNIC...
          </span>
        )}
      </div>
      {(error || note) && <p className="mt-1.5 text-[12.5px] font-medium text-red-600">{error || note}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (!f.type.startsWith("image/")) return setNote("Please choose a photo (JPG or PNG).");
          if (f.size > MAX_BYTES) return setNote("This photo is too large. Please use one under 12MB.");
          setNote("");
          try {
            onChange(await compressImage(f), f);
          } catch {
            setNote("This photo could not be read. Please try another one.");
          }
        }}
      />
    </div>
  );
}

export function CnicPhotos({
  front,
  back,
  onFront,
  onBack,
  onDetected,
  errors,
}: {
  front: string;
  back: string;
  onFront: (v: string) => void;
  onBack: (v: string) => void;
  /** Front se parhi gayi details (sirf khali fields bharti hain) */
  onDetected: (d: CnicData) => void;
  errors: { front?: string; back?: string };
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid grid-cols-2 gap-3">
      <CnicSlot
        side="Front"
        value={front}
        busy={busy}
        error={errors.front}
        onChange={async (v, file) => {
          onFront(v);
          if (!file) return;
          setBusy(true);
          try {
            onDetected(await readCnic(file));
          } catch {
            /* OCR na chale to user khud likhe */
          } finally {
            setBusy(false);
          }
        }}
      />
      <CnicSlot side="Back" value={back} error={errors.back} onChange={(v) => onBack(v)} />
    </div>
  );
}

/* ---------- Business registration documents (optional, sirf registered business ke liye) ---------- */

const DOC_MAX = 3;
const DOC_MAX_MB = 4;
const DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export function BusinessDocsField({ files, onChange }: { files: File[]; onChange: (f: File[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState("");

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    const next = [...files];
    let msg = "";
    for (const f of Array.from(list)) {
      if (next.length >= DOC_MAX) {
        msg = `You can add up to ${DOC_MAX} files.`;
        break;
      }
      if (!DOC_TYPES.includes(f.type)) {
        msg = "Only JPG, PNG, WebP or PDF files are allowed.";
        continue;
      }
      if (f.size > DOC_MAX_MB * 1024 * 1024) {
        msg = `Each file must be under ${DOC_MAX_MB} MB.`;
        continue;
      }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setErr(msg);
    onChange(next);
    if (ref.current) ref.current.value = "";
  };

  const size = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

  return (
    <div>
      <input ref={ref} type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" multiple className="sr-only" onChange={(e) => add(e.target.files)} tabIndex={-1} />
      {files.length < DOC_MAX && (
        <button
          type="button"
          onClick={() => ref.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(e.dataTransfer.files);
          }}
          className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-neutral-300 bg-white px-4 py-3.5 text-left transition-colors hover:border-brand-400 hover:bg-brand-50/40"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink text-brand-400">
            <FontAwesomeIcon icon={faFileArrowUp} className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[14px] font-semibold text-ink">{files.length ? "Add another document" : "Upload registration documents"}</span>
            <span className="block text-[12.5px] text-neutral-500">JPG, PNG or PDF, up to {DOC_MAX_MB} MB each, max {DOC_MAX} files</span>
          </span>
        </button>
      )}
      {files.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {files.map((f, i) => (
            <li key={f.name + f.size} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-black/[0.06]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <FontAwesomeIcon icon={f.type === "application/pdf" ? faFilePdf : faFileImage} className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold text-ink">{f.name}</span>
                <span className="block text-[12px] text-neutral-500">{size(f.size)}</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-red-50 hover:text-red-600"
              >
                <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {err && <p className="mt-1.5 text-[12.5px] font-medium text-red-600">{err}</p>}
    </div>
  );
}