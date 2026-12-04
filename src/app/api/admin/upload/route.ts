import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { putPublicObject } from "@/lib/object-storage";
import { consumeRateLimit } from "@/lib/rate-limit";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const imageTypes = {
  "image/jpeg": { extension: ".jpg", matches: (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { extension: ".png", matches: (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/webp": { extension: ".webp", matches: (b: Uint8Array) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP" },
} as const;

export async function POST(request: Request) {
  if (!verifyAdminAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await consumeRateLimit(request, "admin-image-upload", 30, 3600))) return NextResponse.json({ error: "Upload limit reached. Try again later." }, { status: 429 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    if (file.size === 0 || file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Images must be smaller than 10 MB." }, { status: 413 });
    const type = imageTypes[file.type as keyof typeof imageTypes];
    if (!type) return NextResponse.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 415 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!type.matches(bytes)) return NextResponse.json({ error: "The file content does not match its image type." }, { status: 415 });
    const key = "uploads/" + randomUUID() + type.extension;
    const url = await putPublicObject(key, Buffer.from(bytes), file.type);
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("Admin image upload failed", error);
    return NextResponse.json({ error: error instanceof Error && error.message.includes("not configured") ? "Persistent image storage is not configured. Set the S3 storage environment variables." : "Upload failed." }, { status: 503 });
  }
}
