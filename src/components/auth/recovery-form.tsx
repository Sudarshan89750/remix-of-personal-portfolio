"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type Mode = "forgot" | "reset" | "resend";
export function RecoveryForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isEmailMode = mode !== "reset";
  const title = mode === "forgot" ? "Forgot your password?" : mode === "resend" ? "Verify your email" : "Choose a new password";
  const description = mode === "forgot" ? "Enter your account email and we will send a secure reset link." : mode === "resend" ? "If your account needs verification, we will send a fresh confirmation link." : "Reset links expire after 30 minutes.";
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const endpoint = mode === "forgot" ? "forgot-password" : mode === "resend" ? "resend-verification" : "reset-password";
      const body = mode === "reset" ? { token: params.get("token") || "", password } : { email };
      const response = await fetch("/api/auth/" + endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to continue.");
      setMessage(data.message || "Password updated.");
      if (mode === "reset") setTimeout(() => router.push("/login"), 1200);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  const field = "w-full rounded-xl border border-[#e3e9e3] bg-[#fbfcfa] px-4 py-3 text-sm text-[#202a23] outline-none focus:border-[#6b9b80]";
  return <main className="flex min-h-screen items-center justify-center bg-[#f1f3f0] px-5 py-12"><section className="w-full max-w-md rounded-[28px] border border-[#e4e9e4] bg-white p-8 shadow-[0_18px_65px_rgba(24,39,30,.08)] sm:p-10"><Link href="/" className="text-sm font-bold text-[#285c49]">PhotoGigs.</Link><p className="mt-9 text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">Account recovery</p><h1 className="mt-3 text-3xl font-semibold tracking-[-.05em] text-[#1c261f]">{title}</h1><p className="mt-2 text-sm leading-6 text-[#778078]">{description}</p><form onSubmit={submit} className="mt-7 space-y-4">{isEmailMode ? <label className="block text-xs font-semibold text-[#66736a]">Email address<input className={field + " mt-2"} required type="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} /></label> : <label className="block text-xs font-semibold text-[#66736a]">New password<input className={field + " mt-2"} required type="password" minLength={8} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} /></label>}{message && <p role="status" className="rounded-xl border border-[#d8e9dc] bg-[#f4faf5] px-4 py-3 text-xs text-[#32694a]">{message}</p>}{error && <p role="alert" className="rounded-xl border border-[#efd8d3] bg-[#fff7f5] px-4 py-3 text-xs text-[#9b5142]">{error}</p>}<button disabled={busy} className="w-full rounded-full bg-[#111713] px-5 py-3.5 text-xs font-bold text-white disabled:opacity-60">{busy ? "Please wait…" : mode === "forgot" ? "Send reset link" : mode === "resend" ? "Send verification link" : "Update password"}</button></form><Link href="/login" className="mt-6 inline-block text-xs font-semibold text-[#285c49]">Back to sign in</Link></section></main>;
}
