"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (err) throw new ApiError(err.message, 400);
      setMessage("If that email exists, we sent a reset link.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Request failed.");
    } finally {
      setBusy(false);
    }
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
        <div className="micro" style={{ marginTop: "32px" }}>
          Account recovery
        </div>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginTop: "10px" }}>Reset password</h1>
        <p style={{ marginTop: "16px", color: "var(--color-soft)", maxWidth: "36ch" }}>
          Enter your email and we&apos;ll send a secure reset link.
        </p>
      </div>
      <div style={{ padding: "80px 48px" }}>
        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 400 }}>
          {error ? <p style={{ color: "var(--color-destructive)", fontSize: 13 }}>{error}</p> : null}
          {message ? <p style={{ color: "var(--color-soft)", fontSize: 13 }}>{message}</p> : null}
          <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
            Email
            <input
              className="input-field"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <button type="submit" className="btn-join" disabled={busy}>
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
      </div>
    </div>
  );
}
