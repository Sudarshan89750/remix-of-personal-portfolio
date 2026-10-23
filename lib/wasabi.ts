import "server-only";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

/** Max object size the signed PUT will accept (bytes). */
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

function wasabi() {
  return new S3Client({
    region: process.env.WASABI_REGION ?? "ap-south-1",
    endpoint: process.env.WASABI_ENDPOINT ?? "https://s3.ap-south-1.wasabisys.com",
    credentials: {
      accessKeyId: requireEnv("WASABI_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("WASABI_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: true,
  });
}

export function assertAllowedContentType(contentType: string) {
  if (!ALLOWED.has(contentType)) {
    throw new Error("Unsupported file type");
  }
}

export async function createUploadUrl(opts: {
  userId: string;
  contentType: string;
  ext?: string;
  bytes?: number;
}) {
  assertAllowedContentType(opts.contentType);
  if (opts.bytes != null && (opts.bytes <= 0 || opts.bytes > MAX_UPLOAD_BYTES)) {
    throw new Error(`File must be between 1 byte and ${MAX_UPLOAD_BYTES} bytes`);
  }

  const bucket = requireEnv("WASABI_BUCKET");
  const ext =
    opts.ext?.replace(/[^a-z0-9]/gi, "") ||
    opts.contentType.split("/")[1]?.replace("jpeg", "jpg") ||
    "bin";
  // Path scoped to the authenticated user — never accept client-supplied keys
  const key = `users/${opts.userId}/${randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: opts.contentType,
    ...(opts.bytes != null ? { ContentLength: opts.bytes } : {}),
  });

  const uploadUrl = await getSignedUrl(wasabi(), command, { expiresIn: 60 * 5 });

  // Public base is OK to expose (CDN/object URL prefix). Prefer server env; public is fallback for browsers.
  const publicBase =
    process.env.WASABI_PUBLIC_BASE ||
    process.env.NEXT_PUBLIC_WASABI_PUBLIC_BASE ||
    `${process.env.WASABI_ENDPOINT ?? "https://s3.ap-south-1.wasabisys.com"}/${bucket}`;

  return {
    uploadUrl,
    key,
    publicUrl: `${publicBase.replace(/\/$/, "")}/${key}`,
    maxBytes: MAX_UPLOAD_BYTES,
  };
}
