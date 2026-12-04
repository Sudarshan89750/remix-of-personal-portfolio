ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash text;
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS creator_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  headline varchar(160), bio text, location varchar(160),
  skills jsonb DEFAULT '[]'::jsonb, categories jsonb DEFAULT '[]'::jsonb,
  portfolio_urls jsonb DEFAULT '[]'::jsonb, hourly_rate_inr integer,
  availability varchar(32) DEFAULT 'available', profile_image_url text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title varchar(180) NOT NULL, description text NOT NULL, category varchar(80) NOT NULL,
  skills jsonb DEFAULT '[]'::jsonb, location varchar(160), work_mode varchar(24) DEFAULT 'remote',
  budget_type varchar(24) NOT NULL, budget_min_inr integer, budget_max_inr integer,
  status varchar(24) NOT NULL DEFAULT 'draft', deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cover_letter text NOT NULL, bid_inr integer NOT NULL, delivery_days integer,
  status varchar(24) NOT NULL DEFAULT 'submitted', created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid REFERENCES jobs(id) ON DELETE SET NULL,
  participant_ids jsonb NOT NULL,
  last_message_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL, attachment_url text, read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type varchar(48) NOT NULL, title varchar(180) NOT NULL, body text, href text,
  read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS jobs_status_created_idx ON jobs(status, created_at DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS jobs_client_idx ON jobs(client_id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS proposals_job_idx ON proposals(job_id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS proposals_creator_idx ON proposals(creator_id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS messages_conversation_created_idx ON messages(conversation_id, created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS notifications_user_created_idx ON notifications(user_id, created_at DESC);
--> statement-breakpoint

CREATE UNIQUE INDEX IF NOT EXISTS proposals_job_creator_unique ON proposals(job_id, creator_id);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS conversations_job_unique ON conversations(job_id) WHERE job_id IS NOT NULL;
--> statement-breakpoint
