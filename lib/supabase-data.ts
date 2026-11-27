"use client";

import { createClient } from "@/lib/supabase/client";
import { loanBySlug, loanRequestError, type LoanSlug } from "@/lib/loans";
import type {
  Job,
  JobMessage,
  JobReview,
  ListResult,
  Me,
  MembershipPlan,
  Notification,
  Proposal,
  PublicProfile,
} from "./types";

function listOf<T>(items: T[]): ListResult<T> {
  return { items, total: items.length, page: 1, totalPages: 1 };
}

/** Profiles columns safe for anon/authenticated (email revoked at DB). */
const PROFILE_PUBLIC_COLS =
  "id, first_name, last_name, role, status, membership_tier, bio, city, state, country, avatar_url, skills, hourly_rate, availability_status, created_at, updated_at";

function mapJob(row: Record<string, unknown>): Job {
  return {
    _id: String(row.id),
    clientId: String(row.client_id),
    freelancerId: row.freelancer_id ? String(row.freelancer_id) : undefined,
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    category: String(row.category ?? "Creative"),
    budget: Number(row.budget ?? 0),
    city: (row.city as string) ?? undefined,
    status: String(row.status ?? "open"),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    eventDate: row.event_date ? String(row.event_date) : undefined,
    duration: (row.duration as string) ?? undefined,
    imageUrls: Array.isArray(row.image_urls) ? (row.image_urls as string[]) : [],
    expiresAt: row.expires_at ? String(row.expires_at) : undefined,
  };
}

export function jobExpired(job: { status: string; expiresAt?: string }) {
  if (job.status !== "open" || !job.expiresAt) return false;
  return new Date(job.expiresAt).getTime() <= Date.now();
}

function mapPublic(row: Record<string, unknown>): PublicProfile {
  return {
    id: String(row.id),
    first_name: String(row.first_name ?? ""),
    last_name: String(row.last_name ?? ""),
    city: (row.city as string) ?? null,
    state: (row.state as string) ?? null,
    country: (row.country as string) ?? null,
    avatar_url: (row.avatar_url as string) ?? null,
    bio: (row.bio as string) ?? null,
    skills: (row.skills as string[]) ?? [],
    hourly_rate: row.hourly_rate != null ? Number(row.hourly_rate) : null,
    availability_status: (row.availability_status as string) ?? null,
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapMe(row: Record<string, unknown>, email: string): Me {
  return {
    ...mapPublic(row),
    email,
    status: String(row.status ?? "approved"),
    role: String(row.role ?? "talent"),
    membership_tier: String(row.membership_tier ?? "free"),
  };
}

export async function sbListJobs(params?: {
  limit?: number;
  status?: string;
  category?: string;
  q?: string;
}): Promise<ListResult<Job>> {
  const supabase = createClient();
  let q = supabase.from("jobs").select("*").order("created_at", { ascending: false });
  if (params?.status) q = q.eq("status", params.status);
  if (params?.category) q = q.eq("category", params.category);
  const term = params?.q?.replace(/[%*,().{}\\]/g, "").trim();
  if (term) q = q.or(`title.ilike.%${term}%,city.ilike.%${term}%`);
  q = q.limit(params?.limit ?? 50);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  let items = (data ?? []).map((r) => mapJob(r as Record<string, unknown>));
  if (params?.status === "open") items = items.filter((job) => !jobExpired(job));
  return listOf(items);
}

export async function sbGetJob(id: string): Promise<Job> {
  const supabase = createClient();
  const { data, error } = await supabase.from("jobs").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return mapJob(data as Record<string, unknown>);
}

export async function sbCreateJob(body: {
  title: string;
  description: string;
  category: string;
  budget: number;
  city?: string;
  eventDate?: string;
  duration?: string;
  imageUrls?: string[];
  expiresAt?: string;
}): Promise<Job> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const images = body.imageUrls ?? [];
  if (images.length > 4) throw new Error("A brief can carry up to 4 images.");
  for (const url of images) {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error("Invalid image address.");
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com") {
      throw new Error("Images must come from Cloudinary.");
    }
  }
  let expiresAt: string | null = null;
  if (body.expiresAt) {
    const when = new Date(body.expiresAt);
    if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
      throw new Error("The close time has to be in the future.");
    }
    expiresAt = when.toISOString();
  }
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      client_id: auth.user.id,
      title: body.title,
      description: body.description,
      category: body.category,
      budget: body.budget,
      city: body.city ?? null,
      event_date: body.eventDate ?? null,
      duration: body.duration ?? null,
      image_urls: images,
      expires_at: expiresAt,
      status: "open",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapJob(data as Record<string, unknown>);
}

export async function sbMyPosted(): Promise<ListResult<Job>> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return listOf<Job>([]);
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("client_id", auth.user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return listOf((data ?? []).map((r) => mapJob(r as Record<string, unknown>)));
}

export async function sbMyAssigned(): Promise<ListResult<Job>> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return listOf<Job>([]);
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("freelancer_id", auth.user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return listOf((data ?? []).map((r) => mapJob(r as Record<string, unknown>)));
}

export async function sbSetJobStatus(id: string, status: "open" | "assigned" | "closed") {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("jobs")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapJob(data as Record<string, unknown>);
}

function mapProposal(row: Record<string, unknown>): Proposal {
  return {
    _id: String(row.id),
    jobId: String(row.job_id),
    freelancerId: String(row.freelancer_id),
    coverLetter: String(row.cover_letter ?? ""),
    proposedPrice: Number(row.proposed_price ?? 0),
    estimatedDuration: (row.estimated_duration as string) ?? undefined,
    status: String(row.status ?? "pending") as Proposal["status"],
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function sbCreateProposal(body: {
  jobId: string;
  coverLetter: string;
  proposedPrice: number;
  estimatedDuration?: string;
}): Promise<Proposal> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { data, error } = await supabase
    .from("proposals")
    .insert({
      job_id: body.jobId,
      freelancer_id: auth.user.id,
      cover_letter: body.coverLetter,
      proposed_price: body.proposedPrice,
      estimated_duration: body.estimatedDuration ?? null,
      status: "pending",
    })
    .select("*")
    .single();
  if (error) {
    if (error.code === "23505") throw new Error("You already applied to this job.");
    throw new Error(error.message);
  }
  return mapProposal(data as Record<string, unknown>);
}

export async function sbProposalsForJob(jobId: string): Promise<Proposal[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => mapProposal(r as Record<string, unknown>));
}

export async function sbMyProposals(): Promise<Proposal[]> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("freelancer_id", auth.user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => mapProposal(r as Record<string, unknown>));
}

export async function sbAcceptProposal(id: string): Promise<Job> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("accept_proposal", { p_proposal_id: id });
  if (error) throw new Error(error.message);
  return mapJob(data as Record<string, unknown>);
}

export async function sbRejectProposal(id: string): Promise<Proposal> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("proposals")
    .update({ status: "rejected" })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapProposal(data as Record<string, unknown>);
}

export async function sbWithdrawProposal(id: string): Promise<Proposal> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("proposals")
    .update({ status: "withdrawn" })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapProposal(data as Record<string, unknown>);
}

export async function sbUpdateProfile(patch: Record<string, unknown>): Promise<Me> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const row: Record<string, unknown> = {};
  if (patch.first_name != null || patch.firstName != null)
    row.first_name = patch.first_name ?? patch.firstName;
  if (patch.last_name != null || patch.lastName != null)
    row.last_name = patch.last_name ?? patch.lastName;
  if (patch.bio != null) row.bio = patch.bio;
  if (patch.city != null) row.city = patch.city;
  if (patch.state != null) row.state = patch.state;
  if (patch.country != null) row.country = patch.country;
  if (patch.avatar_url != null || patch.avatarUrl != null)
    row.avatar_url = patch.avatar_url ?? patch.avatarUrl;
  if (patch.skills != null) row.skills = patch.skills;
  if (patch.hourly_rate != null || patch.hourlyRate != null)
    row.hourly_rate = patch.hourly_rate ?? patch.hourlyRate;
  if (patch.availability_status != null || patch.availabilityStatus != null)
    row.availability_status = patch.availability_status ?? patch.availabilityStatus;

  const { data, error } = await supabase
    .from("profiles")
    .update(row)
    .eq("id", auth.user.id)
    .select(PROFILE_PUBLIC_COLS)
    .single();
  if (error) throw new Error(error.message);
  return mapMe(data as Record<string, unknown>, auth.user.email ?? "");
}

export async function sbGetProfile(id: string): Promise<PublicProfile> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_PUBLIC_COLS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Profile not found");
  return mapPublic(data as Record<string, unknown>);
}

export async function sbGetMe(): Promise<Me> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_PUBLIC_COLS)
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) {
    return {
      id: auth.user.id,
      email: auth.user.email ?? "",
      first_name: "",
      last_name: "",
      status: "approved",
      role: "talent",
      membership_tier: "free",
    };
  }
  return mapMe(data as Record<string, unknown>, auth.user.email ?? "");
}

export async function sbDirectory(params?: {
  search?: string;
  limit?: number;
}): Promise<ListResult<PublicProfile>> {
  const supabase = createClient();
  let q = supabase
    .from("profiles")
    .select(PROFILE_PUBLIC_COLS)
    .eq("role", "talent")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(params?.limit ?? 40);
  if (params?.search) {
    const term = params.search.replace(/[%*,().{}]/g, "").trim();
    if (term) {
      q = q.or(
        `first_name.ilike.%${term}%,last_name.ilike.%${term}%,city.ilike.%${term}%,skills.cs.{${term}}`
      );
    }
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return listOf((data ?? []).map((r) => mapPublic(r as Record<string, unknown>)));
}

export async function sbAdminStats(): Promise<Record<string, number>> {
  const supabase = createClient();
  const [talent, jobs, open] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "talent"),
    supabase.from("jobs").select("id", { count: "exact", head: true }),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
  ]);
  return {
    talent: talent.count ?? 0,
    users: talent.count ?? 0,
    briefs: open.count ?? 0,
    jobs: jobs.count ?? 0,
    bookings: 0,
    gmv: 0,
    revenue: 0,
  };
}

export async function sbAdminPending(): Promise<ListResult<Me>> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_list_pending_profiles");
  if (error) throw new Error(error.message);
  return listOf(
    (data ?? []).map((r: Record<string, unknown>) => mapMe(r, String(r.email ?? "")))
  );
}

export async function sbAdminSetStatus(id: string, status: "approved" | "blocked" | "pending") {
  const supabase = createClient();
  const { error } = await supabase.rpc("admin_set_profile_status", { p_id: id, p_status: status });
  if (error) throw new Error(error.message);
  return { ok: true as const };
}

function mapNotification(row: Record<string, unknown>): Notification {
  return {
    _id: String(row.id),
    userId: String(row.user_id),
    type: String(row.type ?? ""),
    title: String(row.title ?? ""),
    body: String(row.body ?? ""),
    referenceId: row.reference_id ? String(row.reference_id) : undefined,
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function sbListNotifications(params?: {
  limit?: number;
  unreadOnly?: boolean;
}): Promise<ListResult<Notification>> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return listOf<Notification>([]);
  let q = supabase
    .from("notifications")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(params?.limit ?? 50);
  if (params?.unreadOnly) q = q.eq("is_read", false);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return listOf((data ?? []).map((r) => mapNotification(r as Record<string, unknown>)));
}

export async function sbUnreadCount(): Promise<number> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return 0;
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", auth.user.id)
    .eq("is_read", false);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function sbMarkNotificationRead(id: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true as const };
}

export async function sbMarkAllNotificationsRead() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", auth.user.id)
    .eq("is_read", false);
  if (error) throw new Error(error.message);
  return { ok: true as const };
}

export async function sbMembershipPlans(): Promise<MembershipPlan[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("membership_plans")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => {
    const row = r as Record<string, unknown>;
    return {
      id: String(row.id),
      name: String(row.name ?? ""),
      price: Number(row.price ?? 0),
      trialDurationDays: Number(row.trial_duration_days ?? 0),
      features: (row.features as string[]) ?? [],
      isPopular: Boolean(row.is_popular),
    };
  });
}

export type LoanApplication = {
  id: string;
  product: LoanSlug;
  amount: number;
  tenureMonths: number;
  city: string;
  purpose: string;
  status: "submitted";
  createdAt: string;
};

export async function sbMyLoans(): Promise<LoanApplication[]> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase
    .from("loan_applications")
    .select("id, product, amount, tenure_months, city, purpose, status, created_at")
    .eq("applicant_id", auth.user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    product: String(row.product) as LoanSlug,
    amount: Number(row.amount),
    tenureMonths: Number(row.tenure_months),
    city: String(row.city),
    purpose: String(row.purpose),
    status: "submitted",
    createdAt: String(row.created_at),
  }));
}

export async function sbCreateLoanApplication(body: {
  product: LoanSlug;
  amount: number;
  tenureMonths: number;
  city: string;
  purpose: string;
}): Promise<void> {
  const product = loanBySlug(body.product);
  if (!product) throw new Error("That loan is not on the list.");
  const problem = loanRequestError(product, body);
  if (problem) throw new Error(problem);
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase.from("loan_applications").insert({
    applicant_id: auth.user.id,
    product: body.product,
    amount: body.amount,
    tenure_months: body.tenureMonths,
    city: body.city.trim(),
    purpose: body.purpose.trim(),
    status: "submitted",
  });
  if (error) throw new Error(error.message);
}

export async function sbListJobMessages(jobId: string): Promise<JobMessage[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("job_messages")
    .select("id, job_id, sender_id, body, created_at")
    .eq("job_id", jobId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    jobId: String(row.job_id),
    senderId: String(row.sender_id),
    body: String(row.body),
    createdAt: String(row.created_at),
  }));
}

export async function sbSendJobMessage(jobId: string, body: string): Promise<void> {
  const text = body.trim();
  if (text.length < 1 || text.length > 2000) throw new Error("Write a short note.");
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase.from("job_messages").insert({
    job_id: jobId,
    sender_id: auth.user.id,
    body: text,
  });
  if (error) throw new Error(error.message);
}

export async function sbInviteTalent(jobId: string, talentId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("job_invites").insert({ job_id: jobId, talent_id: talentId });
  if (error) {
    if (error.code === "23505") throw new Error("Already invited to that brief.");
    throw new Error(error.message);
  }
}

export async function sbMyInvites(): Promise<Job[]> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase
    .from("job_invites")
    .select("job_id")
    .eq("talent_id", auth.user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const ids = (data ?? []).map((row) => String(row.job_id));
  if (ids.length === 0) return [];
  const { data: jobs, error: jobError } = await supabase.from("jobs").select("*").in("id", ids);
  if (jobError) throw new Error(jobError.message);
  const byId = new Map((jobs ?? []).map((row) => [String((row as { id: string }).id), mapJob(row as Record<string, unknown>)]));
  return ids.flatMap((id) => {
    const job = byId.get(id);
    return job ? [job] : [];
  });
}

export async function sbListReviews(subjectId: string): Promise<JobReview[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("job_reviews")
    .select("id, job_id, author_id, subject_id, rating, body, created_at")
    .eq("subject_id", subjectId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapReview);
}

export async function sbMyReview(jobId: string): Promise<JobReview | null> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from("job_reviews")
    .select("id, job_id, author_id, subject_id, rating, body, created_at")
    .eq("job_id", jobId)
    .eq("author_id", auth.user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapReview(data as Record<string, unknown>) : null;
}

export async function sbCreateReview(body: {
  jobId: string;
  subjectId: string;
  rating: number;
  note: string;
}): Promise<void> {
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
    throw new Error("Choose a rating from 1 to 5.");
  }
  const note = body.note.trim();
  if (note.length > 500) throw new Error("Keep the note under 500 characters.");
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase.from("job_reviews").insert({
    job_id: body.jobId,
    author_id: auth.user.id,
    subject_id: body.subjectId,
    rating: body.rating,
    body: note,
  });
  if (error) {
    if (error.code === "23505") throw new Error("You already left a review on this job.");
    throw new Error(error.message);
  }
}

function mapReview(row: Record<string, unknown>): JobReview {
  return {
    id: String(row.id),
    jobId: String(row.job_id),
    authorId: String(row.author_id),
    subjectId: String(row.subject_id),
    rating: Number(row.rating),
    body: String(row.body ?? ""),
    createdAt: String(row.created_at),
  };
}
