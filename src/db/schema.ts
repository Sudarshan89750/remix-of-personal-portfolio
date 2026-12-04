import { pgTable, serial, text, integer, timestamp, boolean, jsonb, uuid, varchar, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  passwordHash: text('password_hash'),
  fullName: text('full_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const competitions = pgTable('competitions', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  season: text('season').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull(),
  prizeINR: integer('prize_inr').notNull(),
  entryFeeINR: integer('entry_fee_inr').notNull(),
  deadline: timestamp('deadline').notNull(),
  hashtag: text('hashtag').notNull(),
  platforms: jsonb('platforms').notNull(),
  scoring: jsonb('scoring').notNull(),
  steps: jsonb('steps').notNull(),
  featured: boolean('featured').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  heroVideoUrl: text('hero_video_url'),
  heroPosterUrl: text('hero_poster_url'),
  upiId: text('upi_id'),
  prizeDescription: text('prize_description'),
  winnerCount: integer('winner_count'),
  winners: jsonb('winners'),
  prizeDriveLink: text('prize_drive_link'),
  winnersDriveLink: text('winners_drive_link'),
  resultsDriveLink: text('results_drive_link'),
  prizes: jsonb('prizes').default([]),
});

export const registrations = pgTable('registrations', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  competitionId: integer('competition_id'),
  paymentStatus: text('payment_status').default('pending'),
  instagramHandle: text('instagram_handle'),
  submissionLink: text('submission_link'),
  transactionId: text('transaction_id'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const winners = pgTable('winners', {
  id: serial('id').primaryKey(),
  competitionId: integer('competition_id').notNull(),
  name: text('name').notNull(),
  position: text('position').notNull(),
  prizeAmount: integer('prize_amount'),
  photoUrl: text('photo_url'),
  instagramHandle: text('instagram_handle').notNull(),
  entryTitle: text('entry_title'),
  prizes: jsonb('prizes').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});


// Marketplace foundation. User records remain the source of identity; these tables
// add creative profiles, briefs, proposals and communication without changing competitions.
export const creatorProfiles = pgTable('creator_profiles', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  headline: varchar('headline', { length: 160 }),
  bio: text('bio'),
  location: varchar('location', { length: 160 }),
  skills: jsonb('skills').$type<string[]>().default([]),
  categories: jsonb('categories').$type<string[]>().default([]),
  portfolioUrls: jsonb('portfolio_urls').$type<string[]>().default([]),
  hourlyRateINR: integer('hourly_rate_inr'),
  availability: varchar('availability', { length: 32 }).default('available'),
  profileImageUrl: text('profile_image_url'),
  isPublished: boolean('is_published').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const jobs = pgTable('jobs', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  clientId: uuid('client_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 180 }).notNull(),
  description: text('description').notNull(),
  category: varchar('category', { length: 80 }).notNull(),
  skills: jsonb('skills').$type<string[]>().default([]),
  location: varchar('location', { length: 160 }),
  workMode: varchar('work_mode', { length: 24 }).default('remote'),
  budgetType: varchar('budget_type', { length: 24 }).notNull(),
  budgetMinINR: integer('budget_min_inr'),
  budgetMaxINR: integer('budget_max_inr'),
  status: varchar('status', { length: 24 }).default('draft').notNull(),
  deadline: timestamp('deadline', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const proposals = pgTable('proposals', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  jobId: uuid('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
  creatorId: uuid('creator_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  coverLetter: text('cover_letter').notNull(),
  bidINR: integer('bid_inr').notNull(),
  deliveryDays: integer('delivery_days'),
  status: varchar('status', { length: 24 }).default('submitted').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex('proposals_job_creator_unique').on(table.jobId, table.creatorId)]);

export const conversations = pgTable('conversations', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  jobId: uuid('job_id').references(() => jobs.id, { onDelete: 'set null' }),
  participantIds: jsonb('participant_ids').$type<string[]>().notNull(),
  lastMessageAt: timestamp('last_message_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex('conversations_job_unique').on(table.jobId)]);

export const messages = pgTable('messages', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  conversationId: uuid('conversation_id').notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  senderId: uuid('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  attachmentUrl: text('attachment_url'),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 48 }).notNull(),
  title: varchar('title', { length: 180 }).notNull(),
  body: text('body'),
  href: text('href'),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
