/** Prevent open redirects via ?next= — only same-origin relative paths. */
export function safeNext(raw: string | null | undefined, fallback = "/work"): string {
  if (!raw) return fallback;
  // One leading slash, then no slash, backslash, whitespace, or control character right after it.
  // A tab or newline would be dropped by the URL parser and turn "/\t/evil.com" into "//evil.com".
  if (!/^\/(?![/\\])/.test(raw) || /[\u0000-\u0020\\]/.test(raw)) return fallback;
  if (raw.includes("://")) return fallback;
  return raw;
}
