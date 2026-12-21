// FILE PATH: features/auth/components/enrolment/SocialAccounts.tsx   (NEW)
// Social media: ek hi field. Field ke andar baayen dropdown se platform chuno (icon ke saath),
// daayen username ya link likho, "Add" dabao (ya Enter). Jo accounts add hue woh isi field ke neeche
// chhote chips me dikhte hain (x se hatao). Sab optional. Database me wahi { platform, url }[] jata hai.
// Agar user likh ke "Add" na dabaye aur aage chala jaye, to field chhorte hi (blur) khud add ho jata hai.
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faChevronDown, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { SOCIAL_PLATFORMS } from "@/lib/constants/enrolment-options";
import { SocialBadge } from "./SocialIcons";

export interface SocialRow {
  platform: string;
  url: string;
}

/** Username ya link: khali jagah aur < > " nahi */
export const SOCIAL_RE = /^[^\s<>"]{2,300}$/;

const MAX = 10;
const label = (p: string) => SOCIAL_PLATFORMS.find((s) => s.value === p)?.label ?? "Website";
const HINT: Record<string, string> = {
  facebook: "Facebook page link or username",
  instagram: "Instagram @username or link",
  tiktok: "TikTok @username or link",
  youtube: "YouTube channel link or @handle",
  linkedin: "LinkedIn profile or company link",
  x: "X @username or link",
  website: "www.yourwebsite.com",
};

/** Khali lines nikal ke database ke liye */
export function cleanSocial(rows: SocialRow[]): SocialRow[] {
  return rows.map((r) => ({ platform: r.platform, url: r.url.trim() })).filter((r) => r.url);
}

export function SocialAccounts({
  value,
  onChange,
  errors = {},
}: {
  value: SocialRow[];
  onChange: (rows: SocialRow[]) => void;
  /** index -> error (server / form validation se) */
  errors?: Record<number, string>;
}) {
  const rows = cleanSocial(value);
  const used = new Set(rows.map((r) => r.platform));
  const firstFree = SOCIAL_PLATFORMS.find((p) => !used.has(p.value))?.value ?? "website";
  const [platform, setPlatform] = useState<string>(firstFree);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const full = rows.length >= MAX;
  const rowErr = Object.values(errors).find(Boolean);

  const add = () => {
    const v = text.trim();
    if (!v) return;
    if (!SOCIAL_RE.test(v)) return setErr("Remove spaces from the username or link.");
    const next = [...rows.filter((r) => !(r.platform === platform && r.url === v)), { platform, url: v }];
    onChange(next);
    setText("");
    setErr("");
    const taken = new Set(next.map((r) => r.platform));
    setPlatform(SOCIAL_PLATFORMS.find((p) => !taken.has(p.value))?.value ?? "website");
  };

  return (
    <div>
      <div
        className={`flex items-stretch border bg-white transition-colors focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/10 ${
          err || rowErr ? "border-red-600" : "border-neutral-400 hover:border-neutral-600"
        } ${full ? "opacity-60" : ""}`}
      >
        <PlatformPicker value={platform} onChange={setPlatform} disabled={full} />
        <input
          id="social-0"
          aria-label={`${label(platform)} username or link`}
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={300}
          disabled={full}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (err) setErr("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={() => text.trim() && SOCIAL_RE.test(text.trim()) && add()}
          placeholder={full ? "You can add up to 10 accounts" : HINT[platform] ?? "Username or link"}
          className="h-12 min-w-0 flex-1 bg-transparent px-3.5 text-[15px] text-ink outline-none placeholder:text-neutral-500"
        />
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={add}
          disabled={!text.trim() || full}
          className="m-1.5 inline-flex shrink-0 items-center gap-1.5 bg-ink px-3.5 text-[13.5px] font-bold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
          Add
        </button>
      </div>
      {(err || rowErr) && <p className="mt-1 text-[12.5px] font-medium text-red-700">{err || rowErr}</p>}

      {rows.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-2" aria-label="Added social media accounts">
          {rows.map((r, i) => (
            <li key={`${r.platform}-${r.url}-${i}`} className="inline-flex max-w-full items-center gap-2 border border-neutral-300 bg-[#f7f6f3] py-1 pl-1.5 pr-1 text-[13.5px] text-ink">
              <SocialBadge platform={r.platform} size={20} />
              <span className="font-semibold">{label(r.platform)}</span>
              <span className="min-w-0 truncate text-neutral-700">{r.url}</span>
              <button
                type="button"
                onClick={() => onChange(rows.filter((_, j) => j !== i))}
                aria-label={`Remove ${label(r.platform)}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center text-neutral-500 hover:bg-white hover:text-red-700"
              >
                <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PlatformPicker({ value, onChange, disabled }: { value: string; onChange: (p: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative shrink-0 border-r border-neutral-300">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Platform: ${label(value)}`}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 items-center gap-2 pl-3 pr-2.5 text-[14px] font-semibold text-ink hover:bg-neutral-50 sm:w-[160px]"
      >
        <SocialBadge platform={value} size={22} />
        <span className="hidden min-w-0 flex-1 truncate text-left sm:block">{label(value)}</span>
        <FontAwesomeIcon icon={faChevronDown} className={`h-2.5 w-2.5 shrink-0 text-neutral-600 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul id={listId} role="listbox" className="absolute left-0 top-[calc(100%+5px)] z-50 w-[210px] border border-neutral-300 bg-white py-1 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)]">
          {SOCIAL_PLATFORMS.map((p) => (
            <li key={p.value} role="option" aria-selected={p.value === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(p.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[14px] text-ink hover:bg-neutral-100 ${p.value === value ? "font-semibold" : ""}`}
              >
                <SocialBadge platform={p.value} size={22} />
                <span className="flex-1">{p.label}</span>
                {p.value === value && <FontAwesomeIcon icon={faCheck} className="h-3 w-3 text-brand-600" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}