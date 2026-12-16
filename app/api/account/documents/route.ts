// FILE PATH: app/api/account/documents/route.ts   (NEW)
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { requireAuth } from "@/lib/auth/session";
import { DOC_KINDS, type DocKind } from "@/lib/auth/role-fields";
import { apiError, apiServerError, apiSuccess } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { DOC_MAX_BYTES, destroyUserDocument, sniffFile, uploadUserDocument } from "@/lib/uploads/user-documents";

/**
 * GET    /api/account/documents          -> apne documents ki list (private files ka link nahi)
 * POST   /api/account/documents          -> multipart: kind + file (ek file per request)
 * DELETE /api/account/documents?id=...   -> apna document hatao
 *
 * Security:
 * - Sirf logged-in user, sirf apna record
 * - JPG / PNG / WebP (aur jahan allowed ho PDF), max 4MB, magic bytes check
 * - CNIC / licence / visiting card private (Cloudinary authenticated)
 * - Rate limit: 30 uploads / 10 min per user
 */

const isDocKind = (v: unknown): v is DocKind => typeof v === "string" && Object.prototype.hasOwnProperty.call(DOC_KINDS, v);

type DocRow = { type: string; publicId?: string; url?: string; private?: boolean; fileName?: string; uploadedAt?: Date };

function publicList(docs: DocRow[]) {
  return docs
    .filter((d) => isDocKind(d.type))
    .map((d) => ({
      id: d.publicId ?? "",
      kind: d.type,
      fileName: d.fileName ?? "",
      private: !!d.private,
      url: d.private ? null : d.url ?? null,
      uploadedAt: d.uploadedAt ?? null,
    }));
}

export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();
    const user = await User.findById(session.id).select("verificationDocuments").lean();
    if (!user) return apiError("Account not found", 404, "NOT_FOUND");
    return apiSuccess({ documents: publicList((user.verificationDocuments ?? []) as DocRow[]) });
  } catch (err) {
    return apiServerError(err, "ACCOUNT_DOCS_GET");
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();

    const limited = enforceRateLimit(req, "account-docs", 30, 10 * 60 * 1000, session.id);
    if (limited) return limited;

    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return apiError("Invalid upload request", 400, "INVALID_FORM");
    }

    const kind = form.get("kind");
    const file = form.get("file");
    if (!isDocKind(kind)) return apiError("Unknown document type", 400, "INVALID_KIND");
    if (!(file instanceof File)) return apiError("Please choose a file", 400, "NO_FILE");
    if (file.size > DOC_MAX_BYTES) return apiError("File must be 4MB or smaller.", 400, "FILE_TOO_LARGE");

    const cfg = DOC_KINDS[kind];
    const buf = Buffer.from(await file.arrayBuffer());
    const fileKind = sniffFile(buf);
    if (!fileKind || (fileKind === "pdf" && !cfg.pdf)) {
      return apiError(cfg.pdf ? "Only JPG, PNG, WebP or PDF files are allowed." : "Only JPG, PNG or WebP images are allowed.", 400, "INVALID_TYPE");
    }

    await connectDB();
    const user = await User.findById(session.id);
    if (!user) return apiError("Account not found", 404, "NOT_FOUND");

    const doc = await uploadUserDocument(user._id.toString(), kind, buf, fileKind, file.name || kind);

    // Is kind ki purani files: limit se zyada hon to sab se purani hatao
    const same = user.verificationDocuments.filter((d) => d.type === kind);
    const remove = same.length >= cfg.max ? same.slice(0, same.length - cfg.max + 1) : [];
    if (remove.length) {
      user.verificationDocuments = user.verificationDocuments.filter((d) => !remove.includes(d));
      await Promise.all(remove.map((d) => destroyUserDocument(d)));
    }
    user.verificationDocuments.push(doc);

    if (kind === "profile_photo") user.avatarUrl = doc.url;
    // CNIC aa gaya to admin ki verification list me chala jaye
    if (kind === "cnic" && (user.verificationStatus === "unverified" || user.verificationStatus === "rejected")) {
      user.verificationStatus = "pending";
    }
    await user.save();

    return apiSuccess({ documents: publicList(user.verificationDocuments as DocRow[]) }, 201);
  } catch (err) {
    return apiServerError(err, "ACCOUNT_DOCS_POST");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAuth();
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return apiError("Document id is required", 400, "VALIDATION_ERROR");

    await connectDB();
    const user = await User.findById(session.id);
    if (!user) return apiError("Account not found", 404, "NOT_FOUND");

    const doc = user.verificationDocuments.find((d) => d.publicId === id);
    if (!doc) return apiError("Document not found", 404, "NOT_FOUND");

    user.verificationDocuments = user.verificationDocuments.filter((d) => d !== doc);
    if (doc.type === "profile_photo") user.avatarUrl = undefined;
    await user.save();
    await destroyUserDocument(doc);

    return apiSuccess({ documents: publicList(user.verificationDocuments as DocRow[]) });
  } catch (err) {
    return apiServerError(err, "ACCOUNT_DOCS_DELETE");
  }
}