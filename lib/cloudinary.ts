import "server-only";

import { createHash } from "crypto";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export function assertJobImage(file: { type: string; size: number }) {
  if (!ALLOWED.has(file.type)) throw new Error("Use a JPEG, PNG, or WebP image.");
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Each image must be under 8 MB.");
  }
}

/** Signed upload. Wasabi stays in env for a later switch. The secret never reaches the browser. */
export async function uploadJobImage(file: Blob, userId: string) {
  assertJobImage({ type: file.type, size: file.size });
  const cloud = requireEnv("CLOUDINARY_CLOUD_NAME");
  const apiKey = requireEnv("CLOUDINARY_API_KEY");
  const secret = requireEnv("CLOUDINARY_API_SECRET");
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `photogigs/jobs/${userId}`;
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${secret}`)
    .digest("hex");

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("folder", folder);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body,
  });
  const json = (await res.json()) as { secure_url?: string; public_id?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url || !json.public_id) {
    throw new Error(json.error?.message || "Cloudinary upload failed");
  }
  return { url: json.secure_url, key: json.public_id };
}

export function assertCloudinaryUrls(urls: string[]) {
  if (urls.length > 4) throw new Error("A brief can carry up to 4 images.");
  for (const url of urls) {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error("Invalid image address.");
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com") {
      throw new Error("Images must come from Cloudinary.");
    }
  }
}
