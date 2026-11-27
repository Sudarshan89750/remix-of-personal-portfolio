"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LinkSimple, Camera, User, Check, Copy } from "@phosphor-icons/react";
import { Button, Input, Spinner, FieldError } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { usersApi, ApiError } from "@/lib/api";
import { signalSuccess } from "@/lib/signal";
import { SOCIAL_FIELDS, socialUrl, type Socials } from "@/lib/types";

const EMPTY_SOCIALS: Socials = { instagram: "", behance: "", website: "", whatsapp: "" };

const PRESET_SKILLS = [
  "Weddings",
  "Portraits",
  "Commercial",
  "Editorial",
  "Fashion",
  "Travel",
  "Food",
  "Fitness",
  "Real Estate",
  "Events",
];

const HIRE_ORDER: (keyof Socials)[] = ["whatsapp", "instagram", "website", "behance"];

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    city: "",
    state: "",
    country: "",
    bio: "",
    phone: "",
    hourlyRate: "",
    skills: "",
    portfolioUrls: "",
    avatarUrl: "",
    availabilityStatus: "",
    socials: { ...EMPTY_SOCIALS } as Socials,
  });
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/profile");
  }, [loading, user, router]);

  useEffect(() => {
    if (user && !hydrated) {
      setForm({
        firstName: user.first_name ?? "",
        lastName: user.last_name ?? "",
        city: user.city ?? "",
        state: user.state ?? "",
        country: user.country ?? "",
        bio: user.bio ?? "",
        phone: user.phone ?? "",
        hourlyRate: user.hourly_rate ? String(user.hourly_rate) : "",
        skills: (user.skills ?? []).join(", "),
        portfolioUrls: (user.portfolio_urls ?? []).join("\n"),
        avatarUrl: user.avatar_url ?? "",
        availabilityStatus: user.availability_status ?? "",
        socials: { ...EMPTY_SOCIALS, ...(user.socials ?? {}) },
      });
      setHydrated(true);
    }
  }, [user, hydrated]);

  const skillList = useMemo(
    () => form.skills.split(",").map((s) => s.trim()).filter(Boolean),
    [form.skills]
  );

  const completion = useMemo(() => {
    const items = [
      { label: "your name", done: form.firstName.trim() !== "" && form.lastName.trim() !== "", pts: 10 },
      { label: "city", done: form.city.trim() !== "", pts: 10 },
      { label: "rate", done: form.hourlyRate.trim() !== "", pts: 15 },
      { label: "bio", done: form.bio.trim() !== "", pts: 10 },
      { label: "a skill", done: skillList.length > 0, pts: 15 },
      { label: "a photo", done: form.avatarUrl.trim() !== "", pts: 10 },
      { label: "portfolio link", done: form.portfolioUrls.split("\n").map((s) => s.trim()).filter(Boolean).length > 0, pts: 15 },
    ];
    const pct = items.reduce((sum, it) => sum + (it.done ? it.pts : 0), 0);
    const nextMissing = items.find((it) => !it.done);
    return { pct, nextMissing };
  }, [form, skillList]);

  const hirePreview = useMemo(() => {
    for (const key of HIRE_ORDER) {
      const v = String(form.socials[key] ?? "").trim();
      if (v) return { key, url: socialUrl(key, v) };
    }
    return null;
  }, [form.socials]);

  if (loading || !hydrated || !user) {
    return (
      <div className="hour-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "var(--color-soft)" }}>
          <Spinner /> Loading your profile
        </div>
      </div>
    );
  }

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function toggleSkill(skill: string) {
    const has = skillList.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (has) {
      set("skills", skillList.filter((s) => s.toLowerCase() !== skill.toLowerCase()).join(", "));
    } else {
      set("skills", [...skillList, skill].join(", "));
    }
  }

  const profileUrl = typeof window !== "undefined" ? `${window.location.origin}/talent/${user.id}` : `/talent/${user.id}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy link. Copy it from the address bar.");
    }
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError("");
    setPhotoBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", "avatar");
      const res = await fetch("/api/media/upload", { method: "POST", body });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Could not store the photo.");
      await usersApi.updateProfile({ avatarUrl: json.url });
      set("avatarUrl", json.url);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not store the photo.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);

    const city = form.city.trim();
    if (!city || skillList.length === 0) {
      setError("Add a city and one skill to go live.");
      if (!city) setStep(1);
      else setStep(3);
      return;
    }

    setBusy(true);
    const cleanSocials = Object.fromEntries(
      Object.entries(form.socials)
        .map(([k, v]) => [k, String(v).trim()])
        .filter(([, v]) => v !== "")
    );
    const body = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      city: form.city.trim() || undefined,
      state: form.state.trim() || undefined,
      country: form.country.trim() || undefined,
      phone: form.phone.trim() || undefined,
      bio: form.bio.trim() || undefined,
      hourlyRate: form.hourlyRate ? Number(form.hourlyRate) : undefined,
      skills: skillList.length ? skillList : undefined,
      portfolioUrls:
        form.portfolioUrls.split("\n").map((s) => s.trim()).filter(Boolean).length
          ? form.portfolioUrls.split("\n").map((s) => s.trim()).filter(Boolean)
          : undefined,
      socials: cleanSocials,
      avatarUrl: form.avatarUrl.trim() || undefined,
      availabilityStatus: form.availabilityStatus || undefined,
    };

    try {
      await usersApi.updateProfile(body);
      await refresh();
      setSaved(true);
      signalSuccess();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  const steps = ["Basics", "Channels", "Proof"];

  return (
    <div className="hour-page" style={{ minHeight: "100vh", padding: "80px 48px 120px" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <div className="micro" style={{ marginBottom: "30px" }}>Profile / N° 001</div>
        <h1 style={{ fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(48px,5vw,76px)", lineHeight: ".9", letterSpacing: "-.02em" }}>
          Your profile
        </h1>
        <p className="meta" style={{ marginTop: "24px", fontSize: "13px", lineHeight: "1.7", maxWidth: "400px", color: "var(--color-soft)" }}>
          City, skills, and a short bio are what the public profile shows. Hire channels are upcoming and are not saved yet.
        </p>

        <div style={{ marginTop: "40px", paddingTop: "30px", borderTop: "1px solid var(--color-line)" }}>
          <p className="meta" style={{ fontSize: "12px", color: "var(--color-soft)" }}>
            {completion.pct >= 100
              ? "Profile 100%. Ready to share."
              : completion.nextMissing
                ? `Profile ${completion.pct}%. Add ${completion.nextMissing.label} to reach ${completion.pct + completion.nextMissing.pts}%.`
                : `Profile ${completion.pct}%.`}
          </p>
          <div style={{ marginTop: "16px", height: "1px", width: "100%", background: "var(--color-line)", borderRadius: "9999px", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                background: "var(--color-ink)",
                borderRadius: "9999px",
                transition: "width .5s ease",
                width: `${completion.pct}%`,
              }}
              aria-hidden="true"
            />
          </div>
          <p className="meta" style={{ marginTop: "16px", fontSize: "12px", color: "var(--color-soft)" }}>
            Step {step} / 3.{" "}
            {steps.map((s, i) => (
              <span key={s} style={{ color: i + 1 === step ? "var(--color-ink)" : "var(--color-soft)" }}>
                {i + 1 === step ? `[ ${s} ]` : s}
                {i < steps.length - 1 ? " . " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>

      <form onSubmit={onSave} style={{ maxWidth: "720px", margin: "40px auto 0", display: "flex", flexDirection: "column", gap: "32px" }}>
        {error && <FieldError>{error}</FieldError>}
        {saved && (
          <div role="status" style={{ padding: "16px 20px", border: "1px solid rgba(76,175,80,.3)", background: "rgba(76,175,80,.1)", borderRadius: "8px", fontSize: "14px", color: "#2e7d32" }}>
            Live. Share your link to get hired
          </div>
        )}

        {step === 1 && (
          <section className="card-shell" style={{ padding: "32px", borderRadius: "8px" }}>
            <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px" }}>
              <User size={20} style={{ color: "var(--color-ink)" }} weight="duotone" />
              <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "24px", letterSpacing: "-.01em" }}>Basics</h2>
            </div>
            <div style={{ marginBottom: "32px", display: "flex", alignItems: "center", gap: "20px" }}>
              <div
                style={{
                  width: 88,
                  height: 88,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  border: "1px solid var(--color-line)",
                  background: "var(--color-paper)",
                  overflow: "hidden",
                }}
              >
                {form.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.avatarUrl} alt="Your profile photo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 28 }}>
                    {`${form.firstName[0] ?? ""}${form.lastName[0] ?? ""}`.toUpperCase() || "PG"}
                  </span>
                )}
              </div>
              <div>
                <label className="btn-dark" style={{ display: "inline-block", cursor: photoBusy ? "wait" : "pointer", opacity: photoBusy ? 0.7 : 1 }}>
                  {photoBusy ? "Uploading" : form.avatarUrl ? "Change photo" : "Add a photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={photoBusy}
                    onChange={(e) => void onPhoto(e.target.files?.[0])}
                    style={{ display: "none" }}
                  />
                </label>
                <p className="meta" style={{ marginTop: 8, fontSize: 12 }}>JPEG, PNG, or WebP, under 8 MB.</p>
              </div>
            </div>
            <div style={{ display: "grid", gap: "20px", gridTemplateColumns: "1fr 1fr" }}>
              <Input label="First name" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required placeholder="Ananya" />
              <Input label="Last name" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} required placeholder="Patel" />
              <Input label="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="10-digit number" />
              <Input label="Hourly rate (INR)" type="number" min={0} value={form.hourlyRate} onChange={(e) => set("hourlyRate", e.target.value)} placeholder="e.g. 2500" />
              <Input label="City" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Mumbai" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Input label="State" value={form.state} onChange={(e) => set("state", e.target.value)} placeholder="MH" />
                <Input label="Country" value={form.country} onChange={(e) => set("country", e.target.value)} placeholder="India" />
              </div>
            </div>
            <div style={{ marginTop: "32px" }}>
              <span className="meta" style={{ display: "block", marginBottom: "12px", fontSize: "12px", color: "var(--color-soft)" }}>Availability</span>
              <div style={{ display: "flex", gap: "12px" }}>
                {(["Available", "Booked"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => set("availabilityStatus", opt)}
                    aria-pressed={form.availabilityStatus === opt}
                    style={{
                      height: "44px",
                      minHeight: "44px",
                      borderRadius: "8px",
                      border: form.availabilityStatus === opt ? "1px solid var(--color-ink)" : "1px solid var(--color-line)",
                      padding: "0 20px",
                      fontFamily: "var(--font-sans)",
                      fontSize: "13px",
                      fontWeight: 500,
                      letterSpacing: "0.01em",
                      
                      background: form.availabilityStatus === opt ? "rgba(20,20,19,.05)" : "transparent",
                      color: form.availabilityStatus === opt ? "var(--color-ink)" : "var(--color-soft)",
                      transition: "all .2s ease",
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <label style={{ marginTop: "32px", display: "block" }}>
              <span className="meta" style={{ display: "block", marginBottom: "12px", fontSize: "12px", color: "var(--color-soft)" }}>About you</span>
              <textarea
                value={form.bio}
                onChange={(e) => set("bio", e.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Wedding and lifestyle photographer from Mumbai."
                style={{
                  width: "100%",
                  borderRadius: "8px",
                  border: "1px solid var(--color-line)",
                  background: "var(--color-paper)",
                  padding: "14px 16px",
                  fontSize: "14px",
                  fontFamily: "var(--font-sans)",
                  color: "var(--color-ink)",
                  transition: "border-color .3s ease",
                  resize: "vertical",
                }}
              />
              <span style={{ marginTop: "8px", display: "block", textAlign: "right", fontSize: "12px", color: "var(--color-soft)" }}>{form.bio.length}/500.</span>
            </label>
          </section>
        )}

        {step === 2 && (
          <section className="card-shell" style={{ padding: "32px", borderRadius: "8px" }}>
            <div style={{ marginBottom: "12px", display: "flex", alignItems: "center", gap: "12px" }}>
              <LinkSimple size={20} style={{ color: "var(--color-ink)" }} weight="duotone" />
              <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "24px", letterSpacing: "-.01em" }}>Channels</h2>
            </div>
            <p style={{ marginBottom: "24px", fontSize: "13px", lineHeight: "1.6", color: "var(--color-soft)" }}>
              Upcoming. These links are not saved on the profile yet.
            </p>
            <div style={{ display: "grid", gap: "20px", gridTemplateColumns: "1fr 1fr" }}>
              {SOCIAL_FIELDS.map((sf) => (
                <div key={sf.key}>
                  <Input
                    label={sf.label}
                    value={form.socials[sf.key] ?? ""}
                    onChange={(e) => set("socials", { ...form.socials, [sf.key]: e.target.value })}
                    placeholder={sf.placeholder}
                  />
                </div>
              ))}
            </div>
            <div style={{ marginTop: "24px", padding: "20px", border: "1px solid var(--color-line)", borderRadius: "8px", background: "var(--color-paper)" }}>
              <p className="meta" style={{ fontSize: "12px", color: "var(--color-soft)" }}>Hire preview</p>
              {hirePreview ? (
                <div style={{ marginTop: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
                  <span style={{ fontSize: "14px", color: "var(--color-ink)" }}>
                    {hirePreview.key} is typed here. It will not appear on the public profile until hire channels ship.
                  </span>
                  <a
                    href={hirePreview.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-dark"
                    style={{ padding: "12px 20px", fontSize: "12px" }}
                  >Hire</a>
                </div>
              ) : (
                <p style={{ marginTop: "16px", fontSize: "13px", color: "var(--color-soft)" }}>Add one channel to preview Hire.</p>
              )}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="card-shell" style={{ padding: "32px", borderRadius: "8px" }}>
            <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px" }}>
              <Camera size={20} style={{ color: "var(--color-ink)" }} weight="duotone" />
              <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "24px", letterSpacing: "-.01em" }}>Proof</h2>
            </div>
            <div>
              <span className="meta" style={{ display: "block", marginBottom: "12px", fontSize: "12px", color: "var(--color-soft)" }}>Skills</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {PRESET_SKILLS.map((skill) => {
                  const active = skillList.some((s) => s.toLowerCase() === skill.toLowerCase());
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      aria-pressed={active}
                      style={{
                        minHeight: "44px",
                        borderRadius: "8px",
                        border: active ? "1px solid var(--color-ink)" : "1px solid var(--color-line)",
                        padding: "8px 16px",
                        fontFamily: "var(--font-sans)",
                        fontSize: "13px",
                        fontWeight: 500,
                        letterSpacing: "0.01em",
                        
                        background: active ? "rgba(20,20,19,.05)" : "transparent",
                        color: active ? "var(--color-ink)" : "var(--color-soft)",
                        transition: "all .2s ease",
                      }}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
              <label style={{ marginTop: "24px", display: "block" }}>
                <span className="meta" style={{ display: "block", marginBottom: "12px", fontSize: "12px", color: "var(--color-soft)" }}>Custom skills, comma separated</span>
                <input
                  value={form.skills}
                  onChange={(e) => set("skills", e.target.value)}
                  placeholder="Weddings, Portraits, Events."
                  style={{
                    height: "44px",
                    width: "100%",
                    borderRadius: "8px",
                    border: "1px solid var(--color-line)",
                    background: "var(--color-paper)",
                    padding: "0 16px",
                    fontSize: "14px",
                    fontFamily: "var(--font-sans)",
                    color: "var(--color-ink)",
                    transition: "border-color .3s ease",
                  }}
                />
              </label>
            </div>
            <label style={{ marginTop: "32px", display: "block" }}>
              <span className="meta" style={{ display: "block", marginBottom: "12px", fontSize: "12px", color: "var(--color-soft)" }}>Portfolio URLs, one per line</span>
              <textarea
                value={form.portfolioUrls}
                onChange={(e) => set("portfolioUrls", e.target.value)}
                rows={3}
                placeholder="https:// portfolio one.\nhttps:// portfolio two."
                style={{
                  width: "100%",
                  borderRadius: "8px",
                  border: "1px solid var(--color-line)",
                  background: "var(--color-paper)",
                  padding: "14px 16px",
                  fontSize: "14px",
                  fontFamily: "var(--font-sans)",
                  color: "var(--color-ink)",
                  transition: "border-color .3s ease",
                  resize: "vertical",
                }}
              />
            </label>
            <a
              href={`/talent/${user.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: "32px", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 500, color: "var(--color-ink)", borderBottom: "1px solid var(--color-soft)", transition: "border-color .25s ease" }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--color-ink)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--color-soft)")}
            >
              <Camera size={16} weight="duotone" /> Preview your public profile in a new tab.
            </a>
          </section>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
          {step > 1 && (
            <Button type="button" variant="secondary" size="lg" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          )}
          {step < 3 ? (
            <Button type="button" size="lg" onClick={() => { setError(""); setStep((s) => s + 1); }}>
              Continue
            </Button>
          ) : (
            <Button type="submit" variant="join" size="lg" disabled={busy}>
              {busy ? <Spinner /> : <><Check size={16} weight="bold" /> Save profile</>}
            </Button>
          )}
          {saved && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "14px", color: "#2e7d32" }}>Saved</span>
          )}
        </div>

        {saved && (
          <div className="card-shell" style={{ marginTop: "32px", padding: "24px", borderRadius: "8px" }}>
            <p style={{ fontSize: "14px", color: "var(--color-ink)" }}>Live. Share your link to get hired</p>
            <div style={{ marginTop: "20px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button type="button" variant="secondary" size="md" onClick={() => void copyLink()}>
                {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy profile link</>}
              </Button>
              <Button type="button" size="md" href={`/talent/${user.id}`}>
                View public profile
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}