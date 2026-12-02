// FILE PATH: lib/utils/index.ts   (NEW file, lib/utils folder ke andar)
//
// `import { cn } from "@/lib/utils"` isi file se resolve hota hai.
// Extra package (clsx / tailwind-merge) ki zaroorat nahi.

type ClassValue = string | number | null | undefined | false | ClassValue[] | Record<string, unknown>;

export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];

  const walk = (value: ClassValue) => {
    if (!value) return;
    if (typeof value === "string" || typeof value === "number") {
      out.push(String(value));
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (typeof value === "object") {
      for (const [key, active] of Object.entries(value)) {
        if (active) out.push(key);
      }
    }
  };

  inputs.forEach(walk);
  return out.join(" ");
}