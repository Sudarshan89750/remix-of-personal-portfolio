/**
 * Security / route probe — no secrets printed.
 * Usage: node scripts/security-probe.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { assertLocalSupabase } from "./probe-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, "")];
    })
);

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
assertLocalSupabase(SUPABASE_URL);
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const APP = process.env.APP_URL || "http://localhost:3001";
const stamp = Date.now();
const results = [];

function step(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function check(pathName, expect) {
  const res = await fetch(`${APP}${pathName}`, { redirect: "manual" });
  const loc = res.headers.get("location") || "";
  const ok =
    typeof expect === "function"
      ? expect(res.status, loc)
      : res.status === expect || (expect === 307 && [301, 302, 307, 308].includes(res.status));
  return { ok, status: res.status, loc };
}

async function signup(email, meta) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "TestPass123!", data: meta }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.msg || body.error_description || JSON.stringify(body));
  let token = body.access_token;
  let id = body.user?.id || body.id;
  if (!token) {
    const login = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "TestPass123!" }),
    });
    const lb = await login.json();
    token = lb.access_token;
    id = lb.user?.id;
  }
  return { token, id, email };
}

async function rest(token, method, table, { query = "", body } = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${query}`, {
    method,
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: method === "POST" || method === "PATCH" ? "return=representation" : "",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

async function main() {
  console.log(`\nSecurity probe → ${APP}\n`);

  // Route gates
  const protectedPaths = [
    "/dashboard",
    "/work",
    "/talent",
    "/search",
    "/notifications",
    "/subscription",
    "/profile",
    "/admin",
    "/work/new",
  ];
  for (const p of protectedPaths) {
    const r = await check(p, (s, loc) => [301, 302, 307, 308].includes(s) && loc.includes("/login"));
    step(`Unauth gate ${p}`, r.ok, `${r.status} → ${r.loc || "n/a"}`);
  }

  // Public should stay public
  for (const p of ["/", "/login", "/signup", "/about", "/privacy", "/terms"]) {
    const r = await check(p, 200);
    step(`Public ${p}`, r.ok, `status ${r.status}`);
  }

  // Public talent detail (no login wall)
  const rTalent = await check("/talent/does-not-exist-id", (s) => s === 200);
  step("Public /talent/:id no login wall", rTalent.ok, `status ${rTalent.status}`);

  // Photographer share redirect
  const rPhoto = await check("/photographer/share-probe-id", (s, loc) =>
    [301, 302, 307, 308].includes(s) && loc.includes("/talent/share-probe-id")
  );
  step("Photographer share redirect", rPhoto.ok, `${rPhoto.status} → ${rPhoto.loc || "n/a"}`);

  // Stubbed product redirects
  for (const p of ["/marketplace", "/chat", "/community"]) {
    const r = await check(p, (s, loc) => [301, 302, 307, 308].includes(s) || s === 200);
    step(`Stub route ${p}`, r.ok, `${r.status} → ${r.loc || "self"}`);
  }

  // Anon REST: should not dump all profiles
  const anonProfiles = await rest(ANON, "GET", "profiles", { query: "?select=id,email,phone&limit=50" });
  const anonCount = Array.isArray(anonProfiles.data) ? anonProfiles.data.length : -1;
  const leakedPii = Array.isArray(anonProfiles.data)
    ? anonProfiles.data.some((p) => p.email || p.phone)
    : false;
  step(
    "Anon cannot list private profile PII",
    anonProfiles.status === 401 || anonProfiles.status === 403 || anonCount === 0 || !leakedPii,
    `status=${anonProfiles.status} rows=${anonCount} pii=${leakedPii}`
  );

  // Anon REST: open jobs readable (marketplace browse intent)
  const anonJobs = await rest(ANON, "GET", "jobs", { query: "?status=eq.open&select=id&limit=5" });
  const anonJobRows = Array.isArray(anonJobs.data) ? anonJobs.data.length : -1;
  step(
    "Anon cannot read jobs",
    anonJobRows === 0 || anonJobs.status === 401 || anonJobs.status === 403,
    `status=${anonJobs.status} rows=${anonJobRows}`
  );

  // Cross-user isolation: A cannot patch B profile
  const a = await signup(`sec.a.${stamp}@example.com`, {
    first_name: "SecA",
    last_name: "Test",
    account_type: "talent",
  });
  const b = await signup(`sec.b.${stamp}@example.com`, {
    first_name: "SecB",
    last_name: "Test",
    account_type: "talent",
  });
  step("Security users created", !!(a.token && b.token));

  const crossPatch = await rest(a.token, "PATCH", "profiles", {
    query: `?id=eq.${b.id}`,
    body: { bio: "HACKED_BY_A" },
  });
  const patched = Array.isArray(crossPatch.data) && crossPatch.data.length > 0;
  step("User A cannot patch User B profile", !patched && crossPatch.status !== 500, `status=${crossPatch.status} patched=${patched}`);

  // A cannot read B notifications
  const crossNotes = await rest(a.token, "GET", "notifications", {
    query: `?user_id=eq.${b.id}&select=id&limit=5`,
  });
  const noteLeak = Array.isArray(crossNotes.data) && crossNotes.data.length > 0;
  step("User A cannot read B notifications", !noteLeak, `status=${crossNotes.status} rows=${Array.isArray(crossNotes.data) ? crossNotes.data.length : "n/a"}`);

  // A cannot accept random proposal via RPC without ownership
  const fakeRpc = await fetch(`${SUPABASE_URL}/rest/v1/rpc/accept_proposal`, {
    method: "POST",
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${a.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_proposal_id: "00000000-0000-0000-0000-000000000099" }),
  });
  step(
    "accept_proposal rejects foreign/missing proposal",
    !fakeRpc.ok,
    `status=${fakeRpc.status}`
  );

  // Middleware fail-open: misconfig shouldn't crash public home
  const home = await check("/", 200);
  step("Home available (middleware fail-open check)", home.ok, `status ${home.status}`);

  const failed = results.filter((x) => !x.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (failed.length) {
    console.log("\nFailed:");
    failed.forEach((f) => console.log(` - ${f.name}: ${f.detail}`));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
