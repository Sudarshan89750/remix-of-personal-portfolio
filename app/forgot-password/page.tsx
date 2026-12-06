"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ApiError } from "@/lib/api";
import { Button, Input, FieldError, Spinner } from "@/components/ui";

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
    <div className="pg-auth">
      <div className="pg-auth-shell">
        <aside className="pg-auth-aside">
          <Link href="/" className="pg-auth-brand" aria-label="PhotoGigs home">
            <span className="pg-auth-mark" aria-hidden="true">
              P
            </span>
            PhotoGigs
          </Link>
          <h2>Reset access to your account.</h2>
          <p>We send a secure link to the email on your profile. No password changes without that step.</p>
        </aside>

        <div className="pg-auth-main">
          <Link href="/login" className="pg-auth-back">
            ← Back to sign in
          </Link>
          <p className="pg-auth-kicker">Account recovery</p>
          <h1>Forgot password</h1>
          <p className="pg-auth-lead">Enter your email and we&apos;ll send a reset link.</p>

          <form onSubmit={onSubmit} className="pg-auth-form">
            <FieldError>{error}</FieldError>
            {message ? <p className="pg-auth-note">{message}</p> : null}
            <Input
              name="email"
              label="Email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Button type="submit" variant="join" size="lg" fullWidth disabled={busy}>
              {busy ? <Spinner /> : "Send reset link"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
