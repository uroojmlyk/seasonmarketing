import bcrypt from "bcryptjs";

/**
 * Password hashing utilities.
 * - bcrypt with cost factor 12 (industry standard for 2024+)
 * - Kabhi plain text password store nahi karte
 * - Kabhi raw password logs me nahi jaata
 */

const SALT_ROUNDS = 12;

/**
 * Plain password ko hash me convert karo.
 * Sign-up / register ke waqt use hota hai.
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  if (!plainPassword || plainPassword.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/**
 * Plain password ko stored hash se compare karo.
 * Login ke waqt use hota hai.
 * Constant-time comparison — timing attacks se safe.
 */
export async function verifyPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  if (!plainPassword || !passwordHash) return false;
  try {
    return await bcrypt.compare(plainPassword, passwordHash);
  } catch {
    // Invalid hash format — treat as mismatch
    return false;
  }
}