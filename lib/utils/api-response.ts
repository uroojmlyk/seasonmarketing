import { NextResponse } from "next/server";

/**
 * Standard API response shape.
 * Sab API routes isi format me respond karenge:
 * { success: true, data: ... }
 * { success: false, error: "message" }
 *
 * Sensitive errors (internal exceptions) kabhi expose nahi hote.
 */

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
}

export function apiSuccess<T>(
  data: T,
  status: number = 200
): NextResponse<ApiSuccess<T>> {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(
  message: string,
  status: number = 400,
  code?: string
): NextResponse<ApiError> {
  return NextResponse.json(
    { success: false, error: message, code },
    { status }
  );
}

/**
 * Internal server error - full details log karo, client ko generic message.
 * DB errors, unexpected exceptions ke liye.
 */
export function apiServerError(
  error: unknown,
  context: string = "API"
): NextResponse<ApiError> {
  // Auth errors (401/403) ko 500 mat banao, sahi status wapas bhejo
  if (
    error instanceof Error &&
    error.name === "AuthError" &&
    typeof (error as { status?: unknown }).status === "number"
  ) {
    const authErr = error as Error & { status: number; code?: string };
    return NextResponse.json(
      { success: false, error: authErr.message, code: authErr.code },
      { status: authErr.status }
    );
  }

  // Log full error server-side (dashboard, Vercel logs)
  console.error(`[${context}]`, error);

  // Client ko generic message - kabhi stack trace nahi
  return NextResponse.json(
    {
      success: false,
      error: "Something went wrong. Please try again.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}