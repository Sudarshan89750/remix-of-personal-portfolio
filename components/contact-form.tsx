"use client";

import { FormEvent, useRef, useState } from "react";
import { Button, FieldError, Input } from "@/components/ui";

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSent(false);
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          message: String(form.get("message") ?? ""),
        }),
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(payload?.error || "Could not send that note.");
        setBusy(false);
        return;
      }
      setSent(true);
      formRef.current?.reset();
      setBusy(false);
    } catch {
      setError("Could not send that note.");
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 18, maxWidth: 480 }}>
      <div className="micro">Or send a note</div>
      <FieldError>{error}</FieldError>
      {sent ? <p style={{ fontSize: 16, lineHeight: 1.6 }}>Sent. We reply from the studio inbox.</p> : null}
      <Input name="name" label="Name" required maxLength={80} autoComplete="name" />
      <Input name="email" label="Email" type="email" required maxLength={200} autoComplete="email" />
      <label className="block">
        <span className="meta mb-2 block text-[10px]">Note</span>
        <textarea name="message" required minLength={8} maxLength={2000} rows={5} className="input-field w-full" />
      </label>
      <Button type="submit" variant="join" disabled={busy}>
        {busy ? "Sending" : "Send"}
      </Button>
    </form>
  );
}
