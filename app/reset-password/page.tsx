"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, FieldError, Spinner } from "@/components/ui";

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
    <div className="pg-auth">
      <div className="pg-auth-shell">
        <aside className="pg-auth-aside">
          <Link href="/" className="pg-auth-brand" aria-label="PhotoGigs home">
            <span className="pg-auth-mark" aria-hidden="true">
              P
            </span>
            PhotoGigs
          </Link>
          <h2>Choose a new password.</h2>
          <p>Pick one you do not use anywhere else. You will sign back into your workspace after saving.</p>
        </aside>

        <div className="pg-auth-main">
          <Link href="/login" className="pg-auth-back">
            ← Back to sign in
          </Link>
          <p className="pg-auth-kicker">Account recovery</p>
          <h1>New password</h1>
          <p className="pg-auth-lead">Then continue to your board.</p>

          <form onSubmit={onSubmit} className="pg-auth-form">
            <FieldError>{error}</FieldError>
            <Input
              name="password"
              label="New password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="8 or more characters"
            />
            <Input
              name="confirm"
              label="Repeat it"
              type="password"
              required
              autoComplete="new-password"
              placeholder="Same password again"
            />
            <Button type="submit" variant="join" size="lg" fullWidth disabled={busy}>
              {busy ? <Spinner /> : "Save password"}
            </Button>
            <p className="pg-auth-foot">
              <Link href="/forgot-password">Link expired? Send a new one</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
