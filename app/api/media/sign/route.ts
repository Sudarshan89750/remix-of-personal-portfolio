import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { assertAllowedContentType, createUploadUrl, MAX_UPLOAD_BYTES } from "@/lib/wasabi";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    const uid = claimsData?.claims?.sub;
    if (!uid || typeof uid !== "string") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      contentType?: string;
      ext?: string;
      bytes?: number;
    };
    if (!body.contentType) {
      return NextResponse.json({ error: "contentType required" }, { status: 400 });
    }
    assertAllowedContentType(body.contentType);

    const signed = await createUploadUrl({
      userId: uid,
      contentType: body.contentType,
      ext: body.ext,
      bytes: body.bytes,
    });

    const { error } = await supabase.from("media_assets").insert({
      owner_id: uid,
      storage_key: signed.key,
      public_url: signed.publicUrl,
      content_type: body.contentType,
      bytes: body.bytes ?? null,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      uploadUrl: signed.uploadUrl,
      key: signed.key,
      publicUrl: signed.publicUrl,
      maxBytes: MAX_UPLOAD_BYTES,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Upload sign failed";
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
