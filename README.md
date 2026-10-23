# PhotoGigs Web

Next.js App Router frontend. **Supabase** is the auth + database backend.

## Setup

1. Copy `.env.example` → `.env.local` and set Supabase URL + anon key.
2. Apply SQL in `supabase/migrations/` (or use Supabase MCP / dashboard).
3. Auth → URL config: `http://localhost:3001/auth/callback`
4. `npm install && npm run dev` (port **3001**)

## Auth

Email + password only. No OTP / Google for now. Profiles auto-create on signup (`talent` | `business`).

## Stack

- Next.js 16, React 19, Tailwind 4
- `@supabase/ssr` for auth + PostgREST
- Wasabi signed uploads via `app/api/media/sign` (optional until keys set)
