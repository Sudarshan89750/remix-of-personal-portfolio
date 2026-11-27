import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
export const runtime = "nodejs";

const ACCOUNT = new Set(["talent", "business"]);

function clean(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    return NextResponse.json({ error: "Signup mail is not configured." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Could not read the form." }, { status: 400 });
  }

  const firstName = clean(body.firstName, 60);
  const lastName = clean(body.lastName, 60);
  const email = clean(body.email, 200).toLowerCase();
  const password = String(body.password ?? "");
  const accountType = clean(body.accountType, 20);
  if (!firstName || !lastName) {
    return NextResponse.json({ error: "Add your first and last name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Use a real email address." }, { status: 400 });
  }
  if (password.length < 8 || password.length > 72) {
    return NextResponse.json({ error: "Use 8 or more characters." }, { status: 400 });
  }
  if (!ACCOUNT.has(accountType)) {
    return NextResponse.json({ error: "Choose talent or business." }, { status: 400 });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const requestOrigin = new URL(request.url).origin;
  let redirectTo = `${site || requestOrigin}/login`;
  if (typeof body.redirectTo === "string") {
    try {
      const target = new URL(body.redirectTo);
      const allowed = target.origin === requestOrigin || (site && target.origin === site);
      if (allowed && (target.pathname === "/login" || target.pathname === "/auth/callback")) {
        redirectTo = target.toString();
      }
    } catch {
      redirectTo = `${site || requestOrigin}/login`;
    }
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await admin.auth.admin.generateLink({
    type: "signup",
    email,
    password,
    options: {
      redirectTo,
      data: { first_name: firstName, last_name: lastName, account_type: accountType },
    },
  });
  if (error || !data.properties?.email_otp || !data.user?.id) {
    const message = error?.message ?? "Could not create the account.";
    const status = /already|registered|exists/i.test(message) ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }

  try {
    await sendMail({
      to: email,
      subject: `Your PhotoGigs code: ${data.properties.email_otp}`,
      text: `Your PhotoGigs code is ${data.properties.email_otp}\n\nEnter it on the sign-up page to finish the account. It works for one hour. If you did not ask for it, ignore this email.\n`,
    });
  } catch (err) {
    console.error("signup mail failed", err instanceof Error ? err.message : "unknown");
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json({ error: "Could not send the confirmation email. Try again." }, { status: 502 });
  }

  return NextResponse.json({ confirm: true });
}
