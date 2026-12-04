import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "admin_token";
const SESSION_SECONDS = 12 * 60 * 60;

function getSecret() {
  const value = process.env.ADMIN_SALT || "";
  return value.length >= 32 ? value : null;
}

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest();
}

export function createAdminToken() {
  const secret = getSecret();
  if (!secret || !process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_PASSWORD and an ADMIN_SALT of at least 32 characters are required.");
  }

  const payload = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return payload + "." + signature(payload, secret).toString("hex");
}

export function verifyAdminPassword(candidate: unknown) {
  const expected = process.env.ADMIN_PASSWORD;
  if (typeof candidate !== "string" || !expected) return false;

  const candidateHash = signature(candidate, "photogigs-admin-password-comparison");
  const expectedHash = signature(expected, "photogigs-admin-password-comparison");
  return timingSafeEqual(candidateHash, expectedHash);
}

export function verifyAdminAuth(request: Request): boolean {
  const secret = getSecret();
  if (!secret) return false;

  const cookieHeader = request.headers.get("cookie") || "";
  const token = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(COOKIE_NAME + "="))
    ?.slice(COOKIE_NAME.length + 1);

  if (!token) return false;
  const [expiry, suppliedHex, extra] = token.split(".");
  if (extra !== undefined || !expiry || !/^\d+$/.test(expiry)) return false;
  if (Number(expiry) <= Math.floor(Date.now() / 1000)) return false;

  const expected = signature(expiry, secret);
  let supplied: Buffer;
  try {
    supplied = Buffer.from(suppliedHex || "", "hex");
  } catch {
    return false;
  }

  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
