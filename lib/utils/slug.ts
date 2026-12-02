import type { Model } from "mongoose";

/**
 * Slug helper.
 *
 * Title se URL-friendly slug banata hai aur DB me uniqueness ensure karta hai.
 * Agar "lahore-house" exist karta hai to "lahore-house-2", phir "lahore-house-3" try karta hai.
 *
 * Usage:
 *   const slug = await ensureUniqueSlug(Property, "10 Marla House Lahore");
 *   // => "10-marla-house-lahore"
 */

/**
 * Text ko URL slug me convert karta hai.
 * - Lowercase
 * - Spaces/underscores → dashes
 * - Sirf a-z, 0-9, dash allowed
 * - Multiple dashes collapse
 */
export function slugify(text: string, maxLen = 100): string {
  return text
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[^a-z0-9\s-]/g, "") // only alphanumerics, space, dash
    .replace(/\s+/g, "-") // spaces → dash
    .replace(/-+/g, "-") // multiple dashes → single
    .replace(/^-+|-+$/g, "") // trim leading/trailing dashes
    .slice(0, maxLen)
    .replace(/^-+|-+$/g, ""); // trim again after slice
}

/**
 * Unique slug generate karta hai.
 * DB me check karta hai ke same slug exist karta hai ya nahi,
 * agar hai to "-2", "-3" etc. append karta hai.
 *
 * @param model - Mongoose model (e.g. Property, Project)
 * @param text - Source text (usually title/name)
 * @param excludeId - (optional) Edit ke waqt current doc ka id — usko ignore karo
 */
export async function ensureUniqueSlug(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>,
  text: string,
  excludeId?: string
): Promise<string> {
  const base = slugify(text);
  if (!base) {
    // Fallback — agar title sirf special chars ka ho
    return `listing-${Date.now().toString(36)}`;
  }

  let candidate = base;
  let counter = 2;

  // Max 20 attempts (practically kabhi nahi hoga, safety ke liye)
  for (let i = 0; i < 20; i++) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };

    const existing = await model.exists(query);
    if (!existing) return candidate;

    candidate = `${base}-${counter}`;
    counter++;
  }

  // Very unlikely — timestamp fallback
  return `${base}-${Date.now().toString(36)}`;
}