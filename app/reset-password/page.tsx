"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 8 || password.length > 72) {
      setError("Use 8 to 72 characters.");
      return;
    }
    if (password !== String(form.get("confirm") ?? "")) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setError("This link has expired. Ask for a new one.");
      setBusy(false);
      return;
    }
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) {
      setError(err.message);
      setBusy(false);
      return;
    }
    router.push("/work");
  }

  return (
    <div
      className="hour-page"
      style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0" }}
    >
      <div style={{ padding: "80px 48px", borderRight: "1px solid var(--color-line)" }}>
        <Link href="/login" className="meta">
          ← Sign in
        </Link>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginTop: "32px" }}>New password</h1>
        <p style={{ marginTop: "16px", color: "var(--color-soft)", maxWidth: "36ch" }}>
          Pick a password you do not use anywhere else.
        </p>
      </div>
      <div style={{ padding: "80px 48px" }}>
        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 400 }}>
          {error ? <p style={{ color: "var(--color-destructive)", fontSize: 13 }}>{error}</p> : null}
          <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
            New password
            <input className="input-field" name="password" type="password" required autoComplete="new-password" />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
            Repeat it
            <input className="input-field" name="confirm" type="password" required autoComplete="new-password" />
          </label>
          <button type="submit" className="btn-join" disabled={busy}>
            {busy ? "Saving…" : "Save password"}
          </button>
          <Link href="/forgot-password" className="meta">
            Link expired? Send a new one
          </Link>
        </form>
      </div>
    </div>
  );
}
