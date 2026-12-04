import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { verifyAdminAuth } from "@/lib/admin-auth";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const imageTypes = {
  "image/jpeg": { extension: ".jpg", matches: (bytes: Uint8Array) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  "image/png": { extension: ".png", matches: (bytes: Uint8Array) => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 },
  "image/webp": { extension: ".webp", matches: (bytes: Uint8Array) => String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP" },
} as const;

export async function POST(request: Request) {
  if (!verifyAdminAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const value = formData.get("file");
    if (!(value instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    if (value.size === 0 || value.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Images must be smaller than 10 MB." }, { status: 413 });
    }

    const imageType = imageTypes[value.type as keyof typeof imageTypes];
    if (!imageType) return NextResponse.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 415 });

    const bytes = new Uint8Array(await value.arrayBuffer());
    if (!imageType.matches(bytes)) return NextResponse.json({ error: "The file content does not match its image type." }, { status: 415 });

    const filename = randomUUID() + imageType.extension;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), bytes, { flag: "wx" });

    return NextResponse.json({ url: "/uploads/" + filename }, { status: 201 });
  } catch (error) {
    console.error("Admin image upload failed", error);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
