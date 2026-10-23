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

async function signup(email) {
  const r = await fetch(`${URL}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password: "TestPass123!",
      data: { first_name: "X", last_name: "Y", account_type: "talent" },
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
const a = await signup(`leak.a.${stamp}@example.com`);
const b = await signup(`leak.b.${stamp}@example.com`);
await new Promise((r) => setTimeout(r, 900));

const res = await fetch(
  `${URL}/rest/v1/profiles?id=eq.${b.id}&select=id,email,phone,first_name,role,status`,
  { headers: { apikey: ANON, Authorization: `Bearer ${a.t}` } }
);
const data = await res.json();
const row = Array.isArray(data) ? data[0] : null;
const list = await fetch(`${URL}/rest/v1/profiles?select=id,email,first_name&limit=5`, {
  headers: { apikey: ANON, Authorization: `Bearer ${a.t}` },
});
const listData = await list.json();

// notify_user callable by authenticated?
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
    p_title: "Security probe",
    p_body: "should not spam",
    p_reference_id: null,
  }),
});

console.log(
  JSON.stringify(
    {
      profileReadStatus: res.status,
      profileReadBody: data,
      canReadOtherEmail: !!row?.email,
      otherEmailMatches: row?.email === `leak.b.${stamp}@example.com`,
      canReadOtherName: !!row?.first_name,
      listStatus: list.status,
      listCount: Array.isArray(listData) ? listData.length : null,
      listHasForeignEmail: Array.isArray(listData)
        ? listData.some((p) => p.id !== a.id && !!p.email)
        : false,
      notifyUserStatus: notify.status,
      notifyUserOk: notify.ok,
    },
    null,
    2
  )
);
