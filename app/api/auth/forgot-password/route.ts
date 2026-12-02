// FILE PATH: app/api/auth/forgot-password/route.ts
//
// Ye route pehle khali file tha (build error: "is not a module").
// Email service (SMTP / Resend) abhi configure nahi, is liye honest 501 deta hai.
// Jab email provider laga lo to yahan asli logic aayega.

import { NextRequest } from "next/server";
import { apiError } from "@/lib/utils/api-response";

export async function POST(_req: NextRequest) {
  return apiError(
    "Password reset by email is not enabled yet. Please contact support.",
    501,
    "NOT_IMPLEMENTED"
  );
}