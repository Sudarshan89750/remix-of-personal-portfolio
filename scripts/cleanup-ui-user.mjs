import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const envText = readFileSync(resolve(import.meta.dirname, "../.env.local"), "utf8");
function env(name) {
  const m = envText.match(new RegExp(`^${name}=(.*)$`, "m"));
  return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
}
const creds = JSON.parse(readFileSync(resolve(import.meta.dirname, ".ui-smoke-creds.json"), "utf8"));
const URL = env("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
const SERVICE = env("SUPABASE_SERVICE_ROLE_KEY");

async function del(path) {
  await fetch(`${URL}${path}`, {
    method: "DELETE",
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, Prefer: "return=minimal" },
  });
}

const jobs = await fetch(`${URL}/rest/v1/jobs?client_id=eq.${creds.id}&select=id`, {
  headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
}).then((r) => r.json());
for (const j of jobs) {
  await del(`/rest/v1/job_reviews?job_id=eq.${j.id}`);
  await del(`/rest/v1/job_messages?job_id=eq.${j.id}`);
  await del(`/rest/v1/job_invites?job_id=eq.${j.id}`);
  await del(`/rest/v1/proposals?job_id=eq.${j.id}`);
  await del(`/rest/v1/jobs?id=eq.${j.id}`);
}
await del(`/rest/v1/profiles?id=eq.${creds.id}`);
await fetch(`${URL}/auth/v1/admin/users/${creds.id}`, {
  method: "DELETE",
  headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
});
console.log("cleaned", creds.id);
