import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { assertImageBytes, MAX_UPLOAD_BYTES, uploadJobImage } from "@/lib/cloudinary";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    const uid = claimsData?.claims?.sub;
    if (!uid || typeof uid !== "string") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 64 * 1024) {
      return NextResponse.json({ error: "Each image must be under 8 MB." }, { status: 413 });
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image." }, { status: 400 });
    }
    await assertImageBytes(file);

    const area = form.get("kind") === "avatar" ? "avatars" : "jobs";
    const uploaded = await uploadJobImage(file, uid, area);
    const { error } = await supabase.from("media_assets").insert({
      owner_id: uid,
      storage_key: uploaded.key,
      public_url: uploaded.url,
      content_type: file.type,
      bytes: file.size,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ url: uploaded.url, maxBytes: MAX_UPLOAD_BYTES });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Upload failed";
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
