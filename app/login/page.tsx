"use client";

import { FormEvent, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, FieldError, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { safeNext } from "@/lib/safe-next";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const next = safeNext(params.get("next"));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      router.push(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Check email and password. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pg-auth">
      <div className="pg-auth-shell">
        <aside className="pg-auth-aside">
          <h2>Welcome back to your creative workspace.</h2>
          <p>Sign in to post briefs, send proposals, and keep every hire in one place.</p>
          <div className="pg-auth-points">
            <span>Briefs with city, date, and budget</span>
            <span>Proposals with a clear price</span>
            <span>One yes — pay each other off-site</span>
          </div>
        </aside>

        <div className="pg-auth-main">
          <p className="pg-auth-kicker">Account</p>
          <h1>Sign in</h1>
          <p className="pg-auth-lead">
            New here?{" "}
            <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create a profile</Link>
          </p>

          <form onSubmit={onSubmit} className="pg-auth-form">
            <FieldError>{error}</FieldError>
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
            <Input
              name="password"
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
            <Button type="submit" variant="join" size="lg" fullWidth disabled={busy}>
              {busy ? <Spinner /> : "Sign in"}
            </Button>
            <p className="pg-auth-foot">
              <Link href="/forgot-password">Forgot password</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
