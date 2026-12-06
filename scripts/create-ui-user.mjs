import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const envText = readFileSync(resolve(import.meta.dirname, "../.env.local"), "utf8");
function env(name) {
  const m = envText.match(new RegExp(`^${name}=(.*)$`, "m"));
  return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
}
const URL = env("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
const SERVICE = env("SUPABASE_SERVICE_ROLE_KEY");
const stamp = Date.now();
const email = `dash.ui.${stamp}@example.com`;
const password = `DashUi!${stamp}`;

const create = await fetch(`${URL}/auth/v1/admin/users`, {
  method: "POST",
  headers: {
    apikey: SERVICE,
    Authorization: `Bearer ${SERVICE}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: "Alex", last_name: "Morgan", account_type: "business" },
  }),
});
const user = await create.json();
if (!create.ok) throw new Error(JSON.stringify(user));
const id = user.id || user.user?.id;
await fetch(`${URL}/rest/v1/profiles`, {
  method: "POST",
  headers: {
    apikey: SERVICE,
    Authorization: `Bearer ${SERVICE}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates",
  },
  body: JSON.stringify({
    id,
    email,
    first_name: "Alex",
    last_name: "Morgan",
    role: "business",
    status: "approved",
  }),
});
writeFileSync(resolve(import.meta.dirname, ".ui-smoke-creds.json"), JSON.stringify({ email, password, id }, null, 2));
console.log(JSON.stringify({ email, password, id }));
