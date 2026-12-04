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
5. Set `ADMIN_PASSWORD` and a separate random `ADMIN_SALT` (at least 32 characters).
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

## Admin security

Admin sessions are signed, HTTP-only cookies with a 12-hour expiry. Admin routes require a valid session. Image uploads accept JPEG, PNG and WebP only, enforce a 10 MB limit, and verify the file signature before saving.

The login rate limiter in this branch is process-local. It is a useful single-instance safeguard, not a distributed rate limiter; use a shared rate-limit store at deployment time if the application runs across multiple instances.

## Database changes

The creative marketplace migration is `drizzle/0003_creative_marketplace.sql`. It adds password hashes to existing users and creates creator profiles, jobs, proposals, conversations, messages and notifications. Run migrations against a database backup/staging environment before production.

## Production readiness

Before opening the marketplace publicly, configure HTTPS and a strong `AUTH_SECRET`, `ADMIN_PASSWORD` and `ADMIN_SALT`; add persistent rate limiting for member authentication and messaging; verify email ownership; implement password reset and account recovery; add abuse reporting/moderation; and run the complete migration/build/browser test suite.

The current implementation does not include payments, escrow, contracts, refunds or dispute resolution. Admin image uploads write to the app's local `public/uploads` directory, so deployments with ephemeral/read-only filesystems need a persistent object-storage adapter before enabling uploads.

Database migration application, production credentials, browser QA and deployment verification are still required before launch.
