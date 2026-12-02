/**
 * One-time backfill script.
 *
 * Purani properties (jin ke paas slug nahi hai) ke liye unique slug generate karta hai.
 * Batch 1 se pehle ki properties ke liye zaroori hai.
 *
 * Run:
 *   npx tsx scripts/backfill-slugs.ts
 *
 * Ya (agar tsx installed nahi):
 *   npx ts-node --compiler-options '{"module":"commonjs"}' scripts/backfill-slugs.ts
 *
 * Safety:
 * - Sirf woh properties update karta hai jinke paas slug nahi hai
 * - Unique index pe fail nahi karega (ensureUniqueSlug use karta hai)
 * - Dry-run option: DRY_RUN=1 npx tsx scripts/backfill-slugs.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import mongoose from "mongoose";
import { connectDB } from "../lib/db/mongodb";
import Property from "../lib/db/models/Property";
import Project from "../lib/db/models/Project";
import { ensureUniqueSlug } from "../lib/utils/slug";

const DRY_RUN = process.env.DRY_RUN === "1";

async function backfillProperties() {
  console.log("🔍 [Properties] Finding docs without slug...");

  // Slug missing ya empty string wali properties
  const missing = await Property.find({
    $or: [
      { slug: { $exists: false } },
      { slug: null },
      { slug: "" },
    ],
  }).select("_id title city");

  console.log(`📊 [Properties] Found ${missing.length} docs without slug`);

  let updated = 0;
  for (const doc of missing) {
    const source = doc.title || `${doc.city}-property`;
    const slug = await ensureUniqueSlug(Property, source, doc._id.toString());

    if (DRY_RUN) {
      console.log(`  [DRY] ${doc._id} → ${slug}`);
    } else {
      await Property.updateOne({ _id: doc._id }, { $set: { slug } });
      console.log(`  ✅ ${doc._id} → ${slug}`);
    }
    updated++;
  }

  console.log(`🎉 [Properties] ${DRY_RUN ? "Would update" : "Updated"} ${updated} docs\n`);
  return updated;
}

async function backfillProjects() {
  console.log("🔍 [Projects] Finding docs without slug...");

  const missing = await Project.find({
    $or: [
      { slug: { $exists: false } },
      { slug: null },
      { slug: "" },
    ],
  }).select("_id name city");

  console.log(`📊 [Projects] Found ${missing.length} docs without slug`);

  let updated = 0;
  for (const doc of missing) {
    const source = doc.name || `${doc.city}-project`;
    const slug = await ensureUniqueSlug(Project, source, doc._id.toString());

    if (DRY_RUN) {
      console.log(`  [DRY] ${doc._id} → ${slug}`);
    } else {
      await Project.updateOne({ _id: doc._id }, { $set: { slug } });
      console.log(`  ✅ ${doc._id} → ${slug}`);
    }
    updated++;
  }

  console.log(`🎉 [Projects] ${DRY_RUN ? "Would update" : "Updated"} ${updated} docs\n`);
  return updated;
}

async function main() {
  if (DRY_RUN) {
    console.log("⚠️  DRY RUN — kuch bhi save nahi hoga\n");
  }

  await connectDB();

  const props = await backfillProperties();
  const projs = await backfillProjects();

  console.log("=".repeat(50));
  console.log(`✅ DONE — Properties: ${props}, Projects: ${projs}`);
  console.log("=".repeat(50));

  await mongoose.connection.close();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Backfill failed:", err);
  process.exit(1);
});