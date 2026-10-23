import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { assertLocalSupabase } from "./probe-guard.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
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
const URL = env.NEXT_PUBLIC_SUPABASE_URL;
assertLocalSupabase(URL);
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function signup(email, meta = {}) {
  const r = await fetch(`${URL}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password: "TestPass123!",
      data: { first_name: "A", last_name: "B", account_type: "talent", ...meta },
    }),
  });
  const b = await r.json();
  let t = b.access_token;
  let id = b.user?.id;
  if (!t) {
    const l = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "TestPass123!" }),
    });
    const lb = await l.json();
    t = lb.access_token;
    id = lb.user?.id;
  }
  return { t, id };
}

const stamp = Date.now();
const a = await signup(`fix.a.${stamp}@example.com`);
const b = await signup(`fix.b.${stamp}@example.com`);
await new Promise((r) => setTimeout(r, 900));

const emailSelect = await fetch(
  `${URL}/rest/v1/profiles?id=eq.${b.id}&select=id,email,first_name`,
  { headers: { apikey: ANON, Authorization: `Bearer ${a.t}` } }
);
const emailBody = await emailSelect.json();

const list = await fetch(`${URL}/rest/v1/profiles?select=id,email,first_name&limit=5`, {
  headers: { apikey: ANON, Authorization: `Bearer ${a.t}` },
});
const listBody = await list.json();

const notify = await fetch(`${URL}/rest/v1/rpc/notify_user`, {
  method: "POST",
  headers: {
    apikey: ANON,
    Authorization: `Bearer ${a.t}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    p_user_id: b.id,
    p_type: "probe",
    p_title: "should fail",
    p_body: "nope",
    p_reference_id: null,
  }),
});

const anonAccept = await fetch(`${URL}/rest/v1/rpc/accept_proposal`, {
  method: "POST",
  headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
  body: JSON.stringify({ p_proposal_id: "00000000-0000-0000-0000-000000000099" }),
});

const safeList = await fetch(
  `${URL}/rest/v1/profiles?select=id,first_name&role=eq.talent&status=eq.approved&limit=3`,
  { headers: { apikey: ANON, Authorization: `Bearer ${a.t}` } }
);

console.log(
  JSON.stringify(
    {
      emailSelectStatus: emailSelect.status,
      emailSelectError: emailBody?.message || emailBody?.code || null,
      canReadOtherEmail: Array.isArray(emailBody) && !!emailBody[0]?.email,
      listWithEmailStatus: list.status,
      listHasForeignEmail: Array.isArray(listBody)
        ? listBody.some((p) => p.id !== a.id && !!p.email)
        : false,
      notifyUserStatus: notify.status,
      notifyUserBlocked: !notify.ok,
      anonAcceptStatus: anonAccept.status,
      anonAcceptBlocked: !anonAccept.ok,
      directoryWithoutEmailOk: safeList.ok,
    },
    null,
    2
  )
);
