import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "@/lib/contact";
import { sendMail } from "@/lib/mail";
export const runtime = "nodejs";

function clean(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Could not read the form." }, { status: 400 });
  }

  const name = clean(body.name, 80).replace(/\s+/g, " ");
  const email = clean(body.email, 200).toLowerCase();
  const message = clean(body.message, 2000);
  if (name.length < 2) return NextResponse.json({ error: "Add your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Use a real email address." }, { status: 400 });
  }
  if (message.length < 8) {
    return NextResponse.json({ error: "Write a short note, at least a sentence." }, { status: 400 });
  }

  try {
    await sendMail({
      to: CONTACT_EMAIL,
      replyTo: email,
      subject: `Note from ${name}`,
      text: `${name} wrote from the contact page.\nReply to ${email}.\n\n${message}\n`,
    });
  } catch (err) {
    console.error("contact mail failed", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Could not send that note. Use the email address instead." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
