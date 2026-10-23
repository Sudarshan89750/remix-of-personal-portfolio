type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[];
};

/** Server-safe JSON-LD script for SEO / AEO / GEO entity markup. */
export function JsonLd({ data }: JsonLdProps) {
  const payload = Array.isArray(data) ? data : [data];
  // Prevent </script> breakout if a string ever contains that sequence
  const json = JSON.stringify(payload.length === 1 ? payload[0] : payload).replace(
    /</g,
    "\\u003c"
  );
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
