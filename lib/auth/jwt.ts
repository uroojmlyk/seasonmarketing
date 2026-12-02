import jwt from "jsonwebtoken";
import type { Role } from "@/lib/db/models/User";

/**
 * JWT utilities.
 * - Access token: 15 minutes, in-memory + HTTP-only cookie
 * - Refresh token: 7 days, HTTP-only cookie only
 * - Algorithm: HS256 (symmetric secret)
 * - Payload minimal — sirf zaroori fields
 */

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error(
    "❌ JWT_ACCESS_SECRET / JWT_REFRESH_SECRET missing — .env.local check karo."
  );
}

export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_TTL = "7d";

export interface AccessTokenPayload {
  sub: string; // userId
  role: Role;
  email: string;
}

export interface RefreshTokenPayload {
  sub: string; // userId
  jti: string; // sessionId (unique per session)
}

/**
 * Access token generate karo (short-lived).
 */
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, ACCESS_SECRET as string, {
    algorithm: "HS256",
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

/**
 * Refresh token generate karo (long-lived).
 * jti = sessionId (DB session document ka _id)
 */
export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, REFRESH_SECRET as string, {
    algorithm: "HS256",
    expiresIn: REFRESH_TOKEN_TTL,
  });
}

/**
 * Access token verify karo.
 * Return null on any error (expired, tampered, wrong secret).
 */
export function verifyAccessToken(token: string): AccessTokenPayload | null {
  try {
    const decoded = jwt.verify(token, ACCESS_SECRET as string, {
      algorithms: ["HS256"],
    }) as AccessTokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Refresh token verify karo.
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
  try {
    const decoded = jwt.verify(token, REFRESH_SECRET as string, {
      algorithms: ["HS256"],
    }) as RefreshTokenPayload;
    return decoded;
  } catch {
    return null;
  }
}