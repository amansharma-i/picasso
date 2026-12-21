import crypto from "crypto";

const KEY_LENGTH = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;

  const original = Buffer.from(originalHex, "hex");
  const derived = crypto.scryptSync(password, salt, original.length, SCRYPT_PARAMS);

  if (original.length !== derived.length) return false;
  return crypto.timingSafeEqual(original, derived);
}
