"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{ padding: "clamp(40px, 8vw, 80px) clamp(16px, 4vw, 36px)", maxWidth: 560 }}>
      <div className="micro" style={{ marginBottom: 14 }}>
        Error
      </div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 400,
          fontSize: "clamp(36px,4vw,56px)",
          lineHeight: 0.95,
          letterSpacing: "-.05em",
        }}
      >
        Something went wrong.
      </h1>
      <p style={{ marginTop: 16, color: "var(--color-soft)", fontSize: 13, lineHeight: 1.6 }}>
        {error.message || "An unexpected error occurred."}
      </p>
      <button type="button" className="dark-button btn-dark" style={{ marginTop: 28 }} onClick={reset}>
        Try again
      </button>
    </div>
  );
}
