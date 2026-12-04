# PhotoGigs

PhotoGigs is a creative community and marketplace for photographers, filmmakers, editors and content creators. It combines creative competitions with a creator directory, project briefs, proposals, private messaging and a member workspace.

## Stack
- Next.js App Router, React and TypeScript
- Neon serverless Postgres with Drizzle ORM
- Tailwind CSS and Zod validation

## Local setup
1. Install dependencies: `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Configure `DATABASE_URL`, `AUTH_SECRET` (unique random value, at least 32 bytes), `ADMIN_PASSWORD` and a separate `ADMIN_SALT` (at least 32 characters).
4. Configure email delivery using `RESEND_API_KEY` and a verified `EMAIL_FROM` sender.
5. Configure S3-compatible object storage using `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` and `S3_PUBLIC_URL`.
6. Apply migrations: `npm run db:migrate`.
7. Start development: `npm run dev`.

## Marketplace features
- Email-verified member registration and signed HTTP-only sessions
- Password reset with single-use, expiring email tokens
- Creator profiles and public creator directory
- Job publishing, discovery and client-controlled brief status
- Proposal submission and single-winner hiring
- Private conversations, inbox messages and notifications
- Member blocking and report submission
- Admin moderation queue with review outcomes
- Competition registration and administration

## Security controls
- Scrypt password hashing and HMAC-signed sessions
- Admin session validation and protected admin routes
- Shared database-backed rate limits for account, messaging, publishing, proposal and upload endpoints
- Zod validation for public member actions
- Atomic SQL statement for proposal acceptance, competing proposal rejection, conversation creation and notifications
- Uploads validate MIME type, file signatures and 10 MB size limit before sending to S3-compatible object storage
- Expiring hashed verification and password-reset tokens

## Database
The migration `0003_creative_marketplace.sql` adds marketplace tables. Migration `0004_security_moderation.sql` adds verified-email state, rate-limit buckets, account tokens, reports and member blocks. Apply migrations to a backed-up staging database before production.

## Deployment checklist
- Use HTTPS and unique production secrets.
- Verify the sender domain and configure Resend.
- Configure an S3-compatible bucket with public read access only for intended public assets; keep write credentials server-side.
- Run migrations against staging and verify backups/restore.
- Run lint, typecheck, production build, database integration tests and browser QA.
- Configure provider-side abuse controls and monitoring.

Payments, escrow, contracts, refunds and dispute resolution are not part of the current marketplace scope. The app's payment-related competition registration flow should be reviewed separately before accepting real payments. This repository update does not imply that a production deployment or database migration has been run.
