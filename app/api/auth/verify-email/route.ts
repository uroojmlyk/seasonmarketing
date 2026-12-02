// FILE PATH: app/api/auth/verify-email/route.ts
//
// Ye route pehle khali file tha (build error: "is not a module").
// Email service (SMTP / Resend) abhi configure nahi, is liye honest 501 deta hai.
// Jab email provider laga lo to yahan asli logic aayega.

import { NextRequest } from "next/server";
import { apiError } from "@/lib/utils/api-response";

export async function POST(_req: NextRequest) {
  return apiError(
    "Email verification is not enabled yet.",
    501,
    "NOT_IMPLEMENTED"
  );
}