import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "dotenv";

// Load env
config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;
const SEED_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL;
const SEED_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI missing in .env.local");
  process.exit(1);
}
if (!SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
  console.error("❌ SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD missing in .env.local");
  process.exit(1);
}

/* ============================================
   SEED USERS
   ============================================ */

const DEMO_PASSWORD = "Demo@1234";

const USERS = [
  { name: "Demo Buyer", email: "buyer@demo.pk", role: "buyer_tenant" as const, status: "active" as const, password: DEMO_PASSWORD },
  { name: "Demo Owner", email: "owner@demo.pk", role: "owner" as const, status: "active" as const, password: DEMO_PASSWORD },
  { name: "Demo Agent", email: "agent@demo.pk", role: "agent" as const, status: "active" as const, password: DEMO_PASSWORD },
  { name: "Demo Agency", email: "agency@demo.pk", role: "agency_admin" as const, status: "active" as const, password: DEMO_PASSWORD },
  { name: "Demo Developer", email: "developer@demo.pk", role: "developer" as const, status: "active" as const, password: DEMO_PASSWORD },
  { name: "Super Admin", email: SEED_ADMIN_EMAIL, role: "super_admin" as const, status: "active" as const, password: SEED_ADMIN_PASSWORD },
];

/* ============================================
   USER SCHEMA (inline — seed script self-contained)
   ============================================ */

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: [
        "buyer_tenant",
        "owner",
        "agent",
        "agency_admin",
        "developer",
        "content_editor",
        "moderator",
        "support_officer",
        "finance_operator",
        "super_admin",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended", "pending_verification"],
      default: "active",
    },
    emailVerified: { type: Boolean, default: true },
    failedLoginAttempts: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

/* ============================================
   MAIN
   ============================================ */

async function main() {
  console.log("🔌 Connecting to MongoDB…");
  await mongoose.connect(MONGODB_URI!, { bufferCommands: false });
  console.log("✅ Connected.\n");

  let created = 0;
  let skipped = 0;

  for (const u of USERS) {
    const existing = await User.findOne({ email: u.email.toLowerCase() });
    if (existing) {
      console.log(`⏭  Skipped (exists): ${u.email} [${u.role}]`);
      skipped++;
      continue;
    }

    const passwordHash = await bcrypt.hash(u.password, 12);
    await User.create({
      name: u.name,
      email: u.email.toLowerCase(),
      passwordHash,
      role: u.role,
      status: u.status,
      emailVerified: true,
    });

    console.log(`✅ Created: ${u.email} [${u.role}]  password: ${u.password}`);
    created++;
  }

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`✅ Created: ${created}  |  Skipped: ${skipped}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  await mongoose.disconnect();
  console.log("🔌 Disconnected.");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});