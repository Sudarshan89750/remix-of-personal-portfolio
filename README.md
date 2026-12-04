# PhotoGigs

PhotoGigs is a creative community and marketplace for photographers, filmmakers, editors and content creators. The app combines creative competitions with a job board, creator directory and member workspace.

## Stack

- Next.js App Router, React and TypeScript
- Neon serverless Postgres with Drizzle ORM
- Tailwind CSS
- Zod request validation

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to a PostgreSQL/Neon connection string.
4. Set `AUTH_SECRET` to a long, unique random value (at least 32 bytes). Do not reuse the admin password or commit secrets.
5. Set `ADMIN_PASSWORD` and `ADMIN_SALT` for the separate admin area.
6. Apply database migrations with `npm run db:migrate`.
7. Start the app with `npm run dev`.

## Marketplace capabilities

- Member registration, sign-in, sign-out and signed HTTP-only sessions
- Creator profiles and public creator directory
- Job publishing, public job listings and job detail pages
- Proposal submission, client review and acceptance
- Private conversation endpoints and inbox
- Member notifications and a personalized workspace
- Existing competition registration and admin management remain available

## Database changes

The creative marketplace migration is `drizzle/0003_creative_marketplace.sql`. It adds password hashes to existing users and creates creator profiles, jobs, proposals, conversations, messages and notifications. Run migrations against a database backup/staging environment before production.

## Important production work

Before opening the marketplace publicly, configure HTTPS and a strong `AUTH_SECRET`, add persistent rate limiting for authentication and messaging endpoints, verify email ownership, implement password reset and account recovery, add abuse reporting/moderation, and run the complete migration/build/browser test suite. Payments, escrow, contracts, refunds and dispute resolution are not implemented.
