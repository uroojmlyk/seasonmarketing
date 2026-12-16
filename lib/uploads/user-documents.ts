// FILE PATH: lib/uploads/user-documents.ts   (NEW)
//
// User documents (profile photo, CNIC, visiting card, logo, licence) Cloudinary par.
// - Profile photo aur logo PUBLIC (profile par dikhte hain)
// - CNIC, visiting card, licence PRIVATE: Cloudinary "authenticated" type,
//   seedha link kaam nahi karta. Admin ko server se signed link milta hai.
// - Har file ek alag request me (Vercel par request body 4.5MB tak hoti hai),
//   is liye limit 4MB. Images browser me pehle chhoti kar di jati hain.

import cloudinary from "@/lib/cloudinary";
import { DOC_KINDS, type DocKind } from "@/lib/auth/role-fields";
import type { IVerificationDocument } from "@/lib/db/models/User";

export const DOC_MAX_BYTES = 4 * 1024 * 1024;

export type FileKind = "jpeg" | "png" | "webp" | "pdf";

/** File ke pehle bytes se asal type pehchano (extension / MIME par bharosa nahi) */
export function sniffFile(buf: Buffer): FileKind | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.toString("ascii", 0, 5) === "%PDF-") return "pdf";
  return null;
}

const MIME: Record<FileKind, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

export async function uploadUserDocument(
  userId: string,
  kind: DocKind,
  buf: Buffer,
  fileKind: FileKind,
  fileName: string
): Promise<IVerificationDocument> {
  const cfg = DOC_KINDS[kind];
  const isPdf = fileKind === "pdf";
  const resourceType = isPdf ? "raw" : "image";
  const stamp = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const result = await cloudinary.uploader.upload(`data:${MIME[fileKind]};base64,${buf.toString("base64")}`, {
    folder: cfg.private ? `season_marketing/private/users/${userId}` : `season_marketing/users/${userId}`,
    // raw file ka public id extension ke sath, taake download sahi naam se ho
    public_id: isPdf ? `${stamp}.pdf` : stamp,
    resource_type: resourceType,
    type: cfg.private ? "authenticated" : "upload",
    overwrite: false,
    ...(isPdf ? {} : { transformation: [{ width: 1600, height: 1600, crop: "limit" }, { quality: "auto" }] }),
  });

  return {
    type: kind,
    url: cfg.private ? undefined : result.secure_url,
    publicId: result.public_id,
    resourceType,
    private: cfg.private,
    fileName: fileName.slice(0, 200),
    uploadedAt: new Date(),
  };
}

/** Admin ke liye dekhne wala link (private file ka signed link) */
export function documentViewUrl(doc: Pick<IVerificationDocument, "url" | "publicId" | "private" | "resourceType">): string | null {
  if (!doc.private) return doc.url ?? null;
  if (!doc.publicId) return null;
  return cloudinary.url(doc.publicId, {
    type: "authenticated",
    resource_type: doc.resourceType ?? "image",
    sign_url: true,
    secure: true,
  });
}

/** Cloudinary se file hatao (fail ho jaye to bhi request na ruke) */
export async function destroyUserDocument(doc: Pick<IVerificationDocument, "publicId" | "private" | "resourceType">) {
  if (!doc.publicId) return;
  try {
    await cloudinary.uploader.destroy(doc.publicId, {
      type: doc.private ? "authenticated" : "upload",
      resource_type: doc.resourceType ?? "image",
      invalidate: true,
    });
  } catch {
    /* best effort */
  }
}