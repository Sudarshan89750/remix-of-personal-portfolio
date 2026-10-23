# Supabase

1. Create project (or use PhotogigsWebApp).
2. Apply `migrations/20261002100000_init.sql` (+ later migrations via MCP/dashboard).
3. Auth → URL config: add `http://localhost:3001/auth/callback` (and production URL).
4. Copy URL + anon key into `frontendwebapp/.env.local`.
5. Optional Wasabi keys for media sign route.
6. Promote an admin: `update profiles set role='admin' where email='you@…';`
