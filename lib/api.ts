"use client";

import type {
  ActiveSubscription,
  Conversation,
  Job,
  JobCategoryRecord,
  ListResult,
  MarketplaceListing,
  MembershipPlan,
  Message,
  Notification,
  Post,
  Proposal,
  PublicProfile,
} from "./types";
import {
  sbAcceptProposal,
  sbAdminPending,
  sbAdminSetStatus,
  sbAdminStats,
  sbCreateCategory,
  sbCreateJob,
  sbCreateProposal,
  sbCreateReview,
  sbCreateSubcategory,
  sbDeleteCategory,
  sbDeleteSubcategory,
  sbDirectory,
  sbGetJob,
  sbGetMe,
  sbGetProfile,
  sbInviteTalent,
  sbListCategories,
  sbListJobMessages,
  sbListJobs,
  sbListReviews,
  sbMyAssigned,
  sbMyInvites,
  sbMyPosted,
  sbMyReview,
  sbListNotifications,
  sbMarkAllNotificationsRead,
  sbMarkNotificationRead,
  sbMembershipPlans,
  sbMyProposals,
  sbProposalsForJob,
  sbRejectProposal,
  sbSetJobStatus,
  sbSendJobMessage,
  sbUnreadCount,
  sbUpdateCategory,
  sbUpdateProfile,
  sbUpdateSubcategory,
  sbWithdrawProposal,
} from "./supabase-data";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

function wrap<T>(p: Promise<T>): Promise<T> {
  return p.catch((e) => {
    throw new ApiError(e instanceof Error ? e.message : "Request failed", 400);
  });
}

function emptyList<T>(): ListResult<T> {
  return { items: [], total: 0, page: 1, totalPages: 1 };
}

function soon<T = unknown>(feature: string): Promise<T> {
  return Promise.reject(new ApiError(`${feature} coming soon.`, 501));
}

export const usersApi = {
  profile: () => wrap(sbGetMe()),
  updateProfile: (data: Record<string, unknown>) => wrap(sbUpdateProfile(data)),
  getPublic: (userId: string) => wrap(sbGetProfile(userId)),
  directory: (params?: { search?: string; limit?: number }) => wrap(sbDirectory(params)),
  updateAvailability: async (status: string) => {
    await wrap(sbUpdateProfile({ availability_status: status }));
    return { ok: true };
  },
  uploadAvatar: (_file: File) => soon("Media upload"),
};

export const jobsApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    subcategory?: string;
    q?: string;
  }) => wrap(sbListJobs(params)),
  get: (id: string) => wrap(sbGetJob(id)),
  create: (
    body: Partial<Job> & { title: string; description: string; category: string; budget: number }
  ) =>
    wrap(
      sbCreateJob({
        title: body.title,
        description: body.description,
        category: body.category,
        subcategory: body.subcategory,
        budget: body.budget,
        city: body.city,
        eventDate: body.eventDate,
        duration: body.duration,
        imageUrls: body.imageUrls,
        expiresAt: body.expiresAt,
      })
    ),
  myPosted: () => wrap(sbMyPosted()),
  myAssigned: () => wrap(sbMyAssigned()),
  submit: (_jobId: string, _body?: { notes?: string; fileUrls?: string[] }) =>
    soon("Job submit"),
  markPaid: (_jobId: string) => soon("Payments"),
  close: (jobId: string) => wrap(sbSetJobStatus(jobId, "closed")),
  cancel: (jobId: string) => wrap(sbSetJobStatus(jobId, "closed")),
};

export const proposalsApi = {
  create: (body: {
    jobId: string;
    coverLetter: string;
    proposedPrice: number;
    estimatedDuration?: string;
    portfolioLinks?: string[];
  }) =>
    wrap(
      sbCreateProposal({
        jobId: body.jobId,
        coverLetter: body.coverLetter,
        proposedPrice: body.proposedPrice,
        estimatedDuration: body.estimatedDuration,
      })
    ),
  forJob: (jobId: string) => wrap(sbProposalsForJob(jobId)),
  mine: () => wrap(sbMyProposals()),
  accept: (id: string) => wrap(sbAcceptProposal(id)),
  reject: (id: string) => wrap(sbRejectProposal(id)),
  withdraw: (id: string) => wrap(sbWithdrawProposal(id)),
};

export const messagesApi = {
  list: (jobId: string) => wrap(sbListJobMessages(jobId)),
  send: (jobId: string, body: string) => wrap(sbSendJobMessage(jobId, body)),
};

export const invitesApi = {
  send: (jobId: string, talentId: string) => wrap(sbInviteTalent(jobId, talentId)),
  mine: () => wrap(sbMyInvites()),
};

export const reviewsApi = {
  forProfile: (subjectId: string) => wrap(sbListReviews(subjectId)),
  mine: (jobId: string) => wrap(sbMyReview(jobId)),
  create: (body: { jobId: string; subjectId: string; rating: number; note: string }) =>
    wrap(sbCreateReview(body)),
};

export const marketplaceApi = {
  list: async (): Promise<ListResult<MarketplaceListing>> => emptyList(),
  get: (_id: string) => soon<MarketplaceListing>("Marketplace"),
  create: (_body: Record<string, unknown>) => soon<MarketplaceListing>("Marketplace"),
  update: (_id: string, _body: Record<string, unknown>) => soon<MarketplaceListing>("Marketplace"),
  remove: (_id: string) => soon<{ ok: true }>("Marketplace"),
  order: (_listingId: string, _body?: Record<string, unknown>) => soon<{ ok: true }>("Marketplace"),
};

export const communityApi = {
  feed: async (): Promise<ListResult<Post>> => emptyList(),
  createPost: (_body: { content: string; mediaUrls?: string[]; hashtags?: string[] }) =>
    soon("Community"),
  like: async (_postId: string) => ({ ok: true }),
  save: async (_postId: string) => ({ ok: true }),
  comments: async (_postId: string) => [],
  addComment: (_postId: string, _content: string) => soon("Community"),
  follow: async (_userId: string) => ({ ok: true }),
};

export const chatApi = {
  conversations: async (): Promise<Conversation[]> => [],
  messages: async (_conversationId: string): Promise<Message[]> => [],
  send: (_conversationId: string, _body: { content: string }) => soon<Message>("Chat"),
  create: (_body: { participantId: string; jobId?: string }) => soon<Conversation>("Chat"),
  markRead: async (_conversationId: string) => ({ ok: true }),
};

export const notificationsApi = {
  list: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) =>
    wrap(sbListNotifications(params)),
  unreadCount: () => wrap(sbUnreadCount()),
  markRead: (id: string) => wrap(sbMarkNotificationRead(id)),
  markAllRead: () => wrap(sbMarkAllNotificationsRead()),
};

export const searchApi = {
  universal: async (q: string) => {
    const [people, jobs] = await Promise.all([
      sbDirectory({ search: q, limit: 20 }),
      sbListJobs({ q, limit: 20 }),
    ]);
    return { freelancers: people.items, jobs: jobs.items };
  },
  freelancers: async (q?: string): Promise<PublicProfile[]> =>
    wrap(sbDirectory({ search: q, limit: 40 }).then((r) => r.items)),
  jobs: async (q: string): Promise<Job[]> => wrap(sbListJobs({ q, limit: 40 }).then((r) => r.items)),
};

export const subscriptionsApi = {
  plans: () => wrap(sbMembershipPlans()),
  active: async (): Promise<ActiveSubscription | null> => {
    const me = await sbGetMe();
    const plans = await sbMembershipPlans();
    const plan = plans.find((p) => p.id === me.membership_tier) ?? plans[0] ?? null;
    if (!plan) return null;
    return {
      id: `local-${me.id}`,
      planId: plan.id,
      status: me.membership_tier === "pro" ? "active" : "free",
      plan,
    };
  },
  // Checkout / payment gateway — next update
  upgrade: async (_planId: string): Promise<{ redirectUrl?: string }> =>
    soon("Subscription checkout"),
  buyAddon: async (_quantity: number): Promise<{ redirectUrl?: string }> =>
    soon("Subscription checkout"),
  invoices: async () => [],
  verify: (_transactionId: string, _type?: "subscription" | "addon") =>
    soon("Subscription checkout"),
};

export const adminApi = {
  users: async (_params?: { page?: number; limit?: number; status?: string }) =>
    wrap(sbDirectory({ limit: 100 })),
  pending: () => wrap(sbAdminPending()),
  stats: () => wrap(sbAdminStats()),
  approve: (id: string) => wrap(sbAdminSetStatus(id, "approved")),
  block: (id: string) => wrap(sbAdminSetStatus(id, "blocked")),
  unblock: (id: string) => wrap(sbAdminSetStatus(id, "approved")),
  ordersActive: async () => [],
  revenue: async () => ({ total: 0 }),
};

export const categoriesApi = {
  list: (opts?: { includeInactive?: boolean }) => wrap(sbListCategories(opts)),
  create: (name: string) => wrap(sbCreateCategory(name)),
  update: (id: string, patch: { name?: string; isActive?: boolean; sortOrder?: number }) =>
    wrap(sbUpdateCategory(id, patch)),
  remove: (id: string) => wrap(sbDeleteCategory(id)),
  createSub: (categoryId: string, name: string) => wrap(sbCreateSubcategory(categoryId, name)),
  updateSub: (id: string, patch: { name?: string; isActive?: boolean; sortOrder?: number }) =>
    wrap(sbUpdateSubcategory(id, patch)),
  removeSub: (id: string) => wrap(sbDeleteSubcategory(id)),
};

export type { JobCategoryRecord };

export const competitionsApi = {
  list: async () => emptyList(),
  getBySlug: (_slug: string) => soon("Competitions"),
  register: (_id: string) => soon("Competitions"),
  recentWinners: async () => [],
};

export const analyticsApi = {
  me: async (_role: "freelancer" | "client") => ({}),
};
