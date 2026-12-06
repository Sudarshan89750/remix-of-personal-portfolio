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
  const type: HourMode = typeParam === "business" ? "business" : "talent";

  useEffect(() => {
    setMode(type);
  }, [type]);

  const destination = params.get("next") ? next : type === "business" ? "/work/new" : "/work";
  const typeLabel = type === "business" ? "business" : "talent";
  const switchHref = `/signup?type=${type === "talent" ? "business" : "talent"}${
    params.get("next") ? `&next=${encodeURIComponent(next)}` : ""
  }`;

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

  return (
    <div className="pg-auth">
      <div className="pg-auth-shell">
        <aside className="pg-auth-aside">
          <h2>
            {type === "business"
              ? "Hire creative people for the work you need done."
              : "Find briefs that fit your craft and rate."}
          </h2>
          <p>
            {type === "business"
              ? "Post the brief, read proposals, accept one. You pay each other off-site."
              : "Build a profile, browse open jobs, and send a clear proposal."}
          </p>
          <div className="pg-auth-points">
            <span>One account works both sides</span>
            <span>City, date, budget up front</span>
            <span>No invented metrics or fake hires</span>
          </div>
        </aside>

        <div className="pg-auth-main">
          <p className="pg-auth-kicker">Get started</p>
          <h1>Create account</h1>
          <p className="pg-auth-lead">
            Already have one?{" "}
            <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link>
          </p>

          {pending ? (
            <form onSubmit={onCode} className="pg-auth-form">
              <FieldError>{error}</FieldError>
              <p className="pg-auth-note">
                We sent a code to <strong>{pending}</strong>. Enter it to finish.
              </p>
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
                {busy ? <Spinner /> : "Confirm and continue"}
              </Button>
              <button
                type="button"
                className="pg-auth-back"
                onClick={() => {
                  setPending("");
                  setError("");
                }}
              >
                Use a different email
              </button>
            </form>
          ) : (
            <form onSubmit={onSubmit} className="pg-auth-form">
              <div className="pg-auth-toggle" role="tablist" aria-label="Account type">
                <Link
                  href={`/signup?type=talent${params.get("next") ? `&next=${encodeURIComponent(next)}` : ""}`}
                  className={type === "talent" ? "is-active" : undefined}
                  role="tab"
                  aria-selected={type === "talent"}
                >
                  Talent
                </Link>
                <Link
                  href={`/signup?type=business${params.get("next") ? `&next=${encodeURIComponent(next)}` : ""}`}
                  className={type === "business" ? "is-active" : undefined}
                  role="tab"
                  aria-selected={type === "business"}
                >
                  Business
                </Link>
              </div>

              <FieldError>{error}</FieldError>
              {notice ? <p className="pg-auth-note">{notice}</p> : null}

              <div className="pg-auth-row">
                <Input
                  name="firstName"
                  label="First name"
                  required
                  autoComplete="given-name"
                  placeholder="Ananya"
                />
                <Input
                  name="lastName"
                  label="Last name"
                  required
                  autoComplete="family-name"
                  placeholder="Patel"
                />
              </div>
              <Input
                name="email"
                label="Email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
              <Input
                name="password"
                label="Password"
                type="password"
                required
                autoComplete="new-password"
                placeholder="8+ characters"
              />
              <p className="pg-auth-note">
                {type === "business"
                  ? "We email a code to confirm the address, then you can post a brief."
                  : "We email a code to confirm the address, then you can browse and apply."}
              </p>
              <Button type="submit" variant="join" size="lg" fullWidth disabled={busy}>
                {busy ? <Spinner /> : `Create ${typeLabel} account`}
              </Button>
              <p className="pg-auth-switch">
                Prefer the other side? <Link href={switchHref}>Switch to {type === "talent" ? "business" : "talent"}</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
