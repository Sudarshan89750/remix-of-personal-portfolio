"use client";

import { FormEvent, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, FieldError, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { setMode, type HourMode } from "@/lib/mode";
import { safeNext } from "@/lib/safe-next";

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { signup, verifyCode } = useAuth();
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const next = safeNext(params.get("next"));
  const typeParam = params.get("type");
  // Admin is never a signup path — only talent | business (DB also rejects admin via trigger)
  const type: HourMode = typeParam === "business" ? "business" : "talent";

  useEffect(() => {
    setMode(type);
  }, [type]);

  const destination = params.get("next") ? next : type === "business" ? "/work/new" : "/work";

  async function onCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await verifyCode(pending, String(new FormData(e.currentTarget).get("code") ?? ""));
      router.push(destination);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not check that code. Try again.");
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    const fd = new FormData(e.currentTarget);
    const firstName = String(fd.get("firstName") ?? "").trim();
    const lastName = String(fd.get("lastName") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    if (!firstName || !lastName) {
      setError("Add your first and last name.");
      return;
    }
    if (password.length < 8) {
      setError("Use 8 or more characters.");
      return;
    }
    setBusy(true);
    try {
      setMode(type);
      const result = await signup(firstName, lastName, email, password);
      if (result === "code") {
        setPending(email.toLowerCase());
        setBusy(false);
        return;
      }
      router.push(destination);
    } catch (err) {
      if (err instanceof ApiError && err.status === 202) {
        setError("");
        setNotice(err.message);
        setBusy(false);
        return;
      }
      setError(err instanceof ApiError ? err.message : "Could not create account. Try again.");
      setBusy(false);
    }
  }

  const typeLabel = type === "business" ? "business" : "talent";
  const typeDesc =
    type === "business"
      ? "Find people for your projects, campaigns, and shifts."
      : "Find work on your terms — campaigns, events, hospitality, retail, creative.";

  return (
    <div
      className="auth-split"
      style={{
        minHeight: "70vh",
        display: "grid",
        gridTemplateColumns: "1fr 1.1fr",
        gap: 40,
        alignItems: "stretch",
        padding: "48px 36px",
      }}
    >
      <div style={{ maxWidth: 480, alignSelf: "center" }}>
        <div className="micro" style={{ marginBottom: 18 }}>
          Join / {typeLabel} / N° 001
        </div>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 400,
            fontSize: "clamp(42px,4.5vw,64px)",
            lineHeight: 0.9,
            letterSpacing: "-.02em",
          }}
        >
          Join PhotoGigs.
        </h1>
        <p className="meta" style={{ marginTop: 18, fontSize: 13, lineHeight: 1.7, maxWidth: 400, color: "var(--color-soft)", textTransform: "none", letterSpacing: "normal" }}>
          {typeDesc}
        </p>
        <p style={{ marginTop: 16, fontSize: 13, color: "var(--color-soft)" }}>
          Have an account?{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ borderBottom: "1px solid var(--color-soft)" }}>
            Sign in
          </Link>
        </p>

        {pending ? (
          <form onSubmit={onCode} style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 18 }}>
            <FieldError>{error}</FieldError>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>We sent a code to {pending}. Enter it to finish.</p>
            <Input
              name="code"
              label="Code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,8}"
              maxLength={8}
              placeholder="123456"
            />
            <Button type="submit" variant="join" size="lg" fullWidth disabled={busy}>
              {busy ? <Spinner /> : <>Confirm and continue</>}
            </Button>
            <button
              type="button"
              onClick={() => {
                setPending("");
                setError("");
              }}
              style={{ fontSize: 14, color: "var(--color-soft)", textAlign: "left" }}
            >
              Use a different email
            </button>
          </form>
        ) : (
        <form onSubmit={onSubmit} style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 18 }}>
          <FieldError>{error}</FieldError>
          {notice ? (
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>{notice}</p>
          ) : null}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Input name="firstName" label="First name" required autoComplete="given-name" placeholder="Ananya" />
            <Input name="lastName" label="Last name" required autoComplete="family-name" placeholder="Patel" />
          </div>
          <Input name="email" label="Email" type="email" required autoComplete="email" placeholder="you@example.com" />
          <Input
            name="password"
            label="Password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="8+ characters"
          />
          <p style={{ fontSize: 16, lineHeight: 1.5, color: "var(--color-soft)" }}>
            {type === "business"
              ? "We email a code to confirm the address, then you can post a gig."
              : "We email a code to confirm the address, then you can browse open gigs and apply."}
          </p>
          <Button type="submit" variant="join" size="lg" fullWidth disabled={busy}>
            {busy ? <Spinner /> : <>Create {typeLabel} account</>}
          </Button>
          <p style={{ fontSize: 16, lineHeight: 1.5, color: "var(--color-soft)" }}>
            Joining as {typeLabel}.{" "}
            <Link
              href={`/signup?type=${type === "talent" ? "business" : "talent"}${params.get("next") ? `&next=${encodeURIComponent(next)}` : ""}`}
              style={{ borderBottom: "1px solid var(--color-soft)" }}
            >
              Switch to {type === "talent" ? "business" : "talent"}
            </Link>
          </p>
        </form>
        )}
      </div>

      <div style={{ position: "relative", alignSelf: "stretch", minHeight: 560 }}>
        <div className="editorial-label" style={{ left: "auto", right: 22, top: 22, bottom: "auto" }}>
          Sign up / {typeLabel} / 01
        </div>
        <img
          src={
            type === "business"
              ? "https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1400"
              : "https://images.pexels.com/photos/2777898/pexels-photo-2777898.jpeg?auto=compress&cs=tinysrgb&w=1400"
          }
          alt={type === "business" ? "Creative team at work" : "Talent on location"}
          style={{
            width: "100%",
            height: "100%",
            minHeight: 560,
            objectFit: "cover",
            filter: "saturate(1.08)",
          }}
        />
      </div>
    </div>
  );
}
