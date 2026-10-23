"use client";

import { FormEvent, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "@phosphor-icons/react";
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
      setBusy(false);
    }
  }

  return (
    <div
      className="auth-split"
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "1fr 1.1fr",
        gap: 40,
        alignItems: "stretch",
        padding: "48px 36px",
      }}
    >
      <div style={{ maxWidth: 480, alignSelf: "center" }}>
        <div className="micro" style={{ marginBottom: 18 }}>
          Sign in / PhotoGigs
        </div>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 400,
            fontSize: "clamp(42px,4.5vw,64px)",
            lineHeight: 0.9,
            letterSpacing: "-.06em",
          }}
        >
          Welcome back.
        </h1>

        <p style={{ marginTop: 24, fontSize: 13, color: "var(--color-soft)" }}>
          New here?{" "}
          <Link
            href={`/signup?next=${encodeURIComponent(next)}`}
            style={{ borderBottom: "1px solid var(--color-soft)" }}
          >
            Create a profile
          </Link>
        </p>

        <form
          onSubmit={onSubmit}
          style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 24 }}
        >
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
            {busy ? (
              <Spinner />
            ) : (
              <>
                Sign in <ArrowRight size={18} />
              </>
            )}
          </Button>
          <p style={{ fontSize: 10, color: "var(--color-soft)" }}>
            <Link href="/forgot-password" style={{ borderBottom: "1px solid var(--color-soft)" }}>
              Forgot password
            </Link>
          </p>
        </form>
      </div>

      <div style={{ position: "relative", alignSelf: "stretch", minHeight: 520 }}>
        <div
          className="editorial-label"
          style={{ left: "auto", right: 22, top: 22, bottom: "auto" }}
        >
          Sign in / PhotoGigs / 01
        </div>
        <img
          src="https://images.pexels.com/photos/3062541/pexels-photo-3062541.jpeg?auto=compress&cs=tinysrgb&w=1400"
          alt="Editorial portrait on set"
          style={{
            width: "100%",
            height: "100%",
            minHeight: 520,
            objectFit: "cover",
            filter: "saturate(.72) contrast(.98)",
          }}
        />
      </div>
    </div>
  );
}
