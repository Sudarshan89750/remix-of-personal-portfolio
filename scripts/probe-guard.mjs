/** Refuse to create Auth users against a hosted project unless explicitly allowed. */
export function assertLocalSupabase(url) {
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    host = "";
  }
  const local = host === "localhost" || host === "127.0.0.1";
  if (!local && process.env.ALLOW_REMOTE_PROBES !== "1") {
    console.error(
      "Refusing to create accounts on a remote Supabase project. Point .env.local at a local stack, or set ALLOW_REMOTE_PROBES=1 for a disposable project."
    );
    process.exit(1);
  }
}
