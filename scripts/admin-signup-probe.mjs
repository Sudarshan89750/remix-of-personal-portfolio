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
const email = `admin.try.${Date.now()}@example.com`;

const r = await fetch(`${URL}/auth/v1/signup`, {
  method: "POST",
  headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    email,
    password: "TestPass123!",
    data: { first_name: "Evil", last_name: "Admin", account_type: "admin" },
  }),
});
const b = await r.json();
let token = b.access_token;
let id = b.user?.id;
if (!token) {
  const l = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "TestPass123!" }),
  });
  const lb = await l.json();
  token = lb.access_token;
  id = lb.user?.id;
}
await new Promise((res) => setTimeout(res, 900));
const p = await fetch(`${URL}/rest/v1/profiles?id=eq.${id}&select=id,role`, {
  headers: { apikey: ANON, Authorization: `Bearer ${token}` },
});
const rows = await p.json();
const role = rows?.[0]?.role;
console.log(JSON.stringify({ signupOk: !!token, role, isAdmin: role === "admin" }, null, 2));
