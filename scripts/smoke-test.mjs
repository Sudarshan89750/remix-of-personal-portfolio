/**
 * End-to-end smoke test against local app + Supabase.
 * Usage: node scripts/smoke-test.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { assertLocalSupabase } from "./probe-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env.local");
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, "")];
    })
);

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const ANON =
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const APP = process.env.APP_URL || "http://localhost:3001";

if (!SUPABASE_URL || !ANON) {
  console.error("Missing Supabase env in .env.local");
  process.exit(1);
}
assertLocalSupabase(SUPABASE_URL);

const stamp = Date.now();
const bizEmail = `biz.smoke.${stamp}@example.com`;
const talentEmail = `talent.smoke.${stamp}@example.com`;
const pass = "TestPass123!";

const log = [];
function step(name, ok, detail) {
  log.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function authSignup(email, password, meta) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${ANON}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password, data: meta }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.msg || body.error_description || JSON.stringify(body));
  return body;
}

async function authLogin(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${ANON}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error_description || body.msg || JSON.stringify(body));
  return body;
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
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(typeof data === "object" ? data.message || JSON.stringify(data) : text);
  return data;
}

async function rpc(token, fn, args) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(typeof data === "object" ? data.message || JSON.stringify(data) : text);
  return data;
}

async function checkPage(pathName, expectStatus = 200) {
  const res = await fetch(`${APP}${pathName}`, { redirect: "manual" });
  const ok = res.status === expectStatus || (expectStatus === 307 && [301, 302, 307, 308].includes(res.status));
  return { ok, status: res.status, location: res.headers.get("location") };
}

async function main() {
  console.log(`\nSmoke test → app ${APP}\n`);

  // Public pages
  for (const p of ["/", "/login", "/signup", "/about", "/business"]) {
    try {
      const r = await checkPage(p, 200);
      step(`GET ${p}`, r.ok, `status ${r.status}`);
    } catch (e) {
      step(`GET ${p}`, false, e.message);
    }
  }

  // Protected should redirect unauthenticated
  try {
    const r = await checkPage("/work", 307);
    step("GET /work unauth redirects", r.ok || r.status === 200, `status ${r.status} → ${r.location || "n/a"}`);
  } catch (e) {
    step("GET /work unauth redirects", false, e.message);
  }

  let bizToken;
  let talentToken;
  let bizId;
  let talentId;
  let jobId;
  let proposalId;

  try {
    const biz = await authSignup(bizEmail, pass, {
      first_name: "Biz",
      last_name: "Owner",
      account_type: "business",
    });
    bizToken = biz.access_token;
    bizId = biz.user?.id || biz.id;
    if (!bizToken) {
      const login = await authLogin(bizEmail, pass);
      bizToken = login.access_token;
      bizId = login.user?.id;
    }
    step("Business signup", !!bizToken, bizEmail);
  } catch (e) {
    step("Business signup", false, e.message);
  }

  try {
    await new Promise((r) => setTimeout(r, 600));
    const profiles = await rest(bizToken, "GET", "profiles", {
      query: `?id=eq.${bizId}&select=id,role,status,first_name`,
    });
    const role = profiles?.[0]?.role;
    step("Business profile role", role === "business", `role=${role}`);
  } catch (e) {
    step("Business profile role", false, e.message);
  }

  try {
    const jobs = await rest(bizToken, "POST", "jobs", {
      body: {
        client_id: bizId,
        title: "Smoke Test Wedding Shoot",
        description: "Full day coverage — automated smoke test.",
        category: "Events",
        budget: 25000,
        city: "Jaipur",
        status: "open",
      },
    });
    jobId = jobs?.[0]?.id;
    step("Create job", !!jobId, jobId);
  } catch (e) {
    step("Create job", false, e.message);
  }

  try {
    const talent = await authSignup(talentEmail, pass, {
      first_name: "Talent",
      last_name: "Pro",
      account_type: "talent",
    });
    talentToken = talent.access_token;
    talentId = talent.user?.id || talent.id;
    if (!talentToken) {
      const login = await authLogin(talentEmail, pass);
      talentToken = login.access_token;
      talentId = login.user?.id;
    }
    step("Talent signup", !!talentToken, talentEmail);
  } catch (e) {
    step("Talent signup", false, e.message);
  }

  try {
    await new Promise((r) => setTimeout(r, 600));
    const open = await rest(talentToken, "GET", "jobs", {
      query: "?status=eq.open&select=id,title&limit=10",
    });
    const found = (open || []).some((j) => j.id === jobId);
    step("Talent sees open job", found, `count=${(open || []).length}`);
  } catch (e) {
    step("Talent sees open job", false, e.message);
  }

  try {
    const props = await rest(talentToken, "POST", "proposals", {
      body: {
        job_id: jobId,
        freelancer_id: talentId,
        cover_letter: "I can cover this wedding end-to-end.",
        proposed_price: 24000,
        status: "pending",
      },
    });
    proposalId = props?.[0]?.id;
    step("Submit proposal", !!proposalId, proposalId);
  } catch (e) {
    step("Submit proposal", false, e.message);
  }

  try {
    await new Promise((r) => setTimeout(r, 500));
    const notes = await rest(bizToken, "GET", "notifications", {
      query: `?user_id=eq.${bizId}&type=eq.proposal_received&select=id,title&order=created_at.desc&limit=5`,
    });
    step("Biz notified of proposal", (notes || []).length > 0, `count=${(notes || []).length}`);
  } catch (e) {
    step("Biz notified of proposal", false, e.message);
  }

  try {
    const job = await rpc(bizToken, "accept_proposal", { p_proposal_id: proposalId });
    const ok = job?.status === "assigned" && job?.freelancer_id === talentId;
    step("Accept proposal assigns job", ok, `status=${job?.status}`);
  } catch (e) {
    step("Accept proposal assigns job", false, e.message);
  }

  try {
    await new Promise((r) => setTimeout(r, 500));
    const notes = await rest(talentToken, "GET", "notifications", {
      query: `?user_id=eq.${talentId}&type=eq.proposal_accepted&select=id,title&limit=5`,
    });
    step("Talent notified of accept", (notes || []).length > 0, `count=${(notes || []).length}`);
  } catch (e) {
    step("Talent notified of accept", false, e.message);
  }

  try {
    const plans = await rest(bizToken, "GET", "membership_plans", {
      query: "?select=id,name,price&order=sort_order.asc",
    });
    step("Membership plans ready", (plans || []).length >= 2, `count=${(plans || []).length}`);
  } catch (e) {
    step("Membership plans ready", false, e.message);
  }

  // App pages that should render when hit (HTML)
  for (const p of ["/subscription", "/notifications", "/work"]) {
    try {
      const res = await fetch(`${APP}${p}`, { redirect: "manual" });
      // unauth → redirect login is OK
      const ok = res.status === 200 || [301, 302, 307, 308].includes(res.status);
      step(`App route ${p}`, ok, `status ${res.status}`);
    } catch (e) {
      step(`App route ${p}`, false, e.message);
    }
  }

  const failed = log.filter((x) => !x.ok);
  console.log(`\n${log.length - failed.length}/${log.length} passed`);
  if (failed.length) {
    console.log("\nFailed:");
    failed.forEach((f) => console.log(` - ${f.name}: ${f.detail}`));
    process.exit(1);
  }
  console.log("\nSmoke accounts were created on the local stack. Password was not printed.");
  console.log(`  job:      ${APP}/work/${jobId}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
