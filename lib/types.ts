"use client";

export type Socials = {
  instagram?: string;
  behance?: string;
  website?: string;
  whatsapp?: string;
  email?: string;
};

export type PublicProfile = {
  id: string;
  first_name: string;
  last_name: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  skills?: string[] | null;
  hourly_rate?: number | null;
  portfolio_urls?: string[] | null;
  socials?: Socials | null;
  average_rating?: number | null;
  total_reviews?: number | null;
  availability_status?: string | null;
  created_at?: string;
};

export type Me = PublicProfile & {
  email: string;
  phone?: string | null;
  status: string;
  role: string;
  membership_tier: string;
};

export type Tokens = { accessToken: string; refreshToken: string };

export type JobCategoryRecord = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  subcategories: JobSubcategoryRecord[];
};

export type JobSubcategoryRecord = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
};

export type Job = {
  _id: string;
  clientId: string;
  freelancerId?: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  budget: number;
  city?: string;
  state?: string;
  country?: string;
  status: string;
  createdAt: string;
  eventDate?: string;
  duration?: string;
  imageUrls?: string[];
  expiresAt?: string;
  deliverables?: string;
  requirements?: string[];
};

export type Proposal = {
  _id: string;
  jobId: string;
  freelancerId: string;
  coverLetter: string;
  proposedPrice: number;
  estimatedDuration?: string;
  portfolioLinks?: string[];
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  createdAt: string;
  jobTitle?: string;
  jobCity?: string;
};

export type MarketplaceListing = {
  _id: string;
  sellerId: string;
  title: string;
  description: string;
  listingType: "sell" | "rent";
  category: string;
  condition?: string;
  price: number;
  rentalPricePerDay?: number;
  city?: string;
  images?: string[];
  imageUrls?: string[];
  status: string;
  createdAt: string;
};

export type Post = {
  _id: string;
  authorId: string;
  content: string;
  media?: Array<string | { url: string }>;
  hashtags?: string[];
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  createdAt: string;
  viewerState?: { liked?: boolean; saved?: boolean };
  author?: PublicProfile;
};

export type Conversation = {
  _id: string;
  participants: string[];
  jobId?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
};

export type Message = {
  _id: string;
  conversationId: string;
  senderId: string;
  content?: string;
  messageType: "text" | "image" | "file";
  fileUrl?: string;
  readBy?: string[];
  createdAt: string;
};

export type Notification = {
  _id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
};

export type MembershipPlan = {
  id: string;
  name: string;
  price: number;
  trialDurationDays?: number;
  features?: string[];
  isPopular?: boolean;
};

export type ActiveSubscription = {
  id: string;
  planId: string;
  status: string;
  currentPeriodEnd?: string;
  plan?: MembershipPlan;
};

export type ListResult<T> = {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
};

export const SOCIAL_FIELDS: { key: keyof Socials; label: string; placeholder: string }[] = [
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/you" },
  { key: "behance", label: "Behance", placeholder: "https://behance.net/you" },
  { key: "website", label: "Website / Portfolio", placeholder: "https://yoursite.com" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+91 98765 43210" },
  { key: "email", label: "Email", placeholder: "you@example.com" },
];

export function socialUrl(name: string, value: string, displayName?: string): string {
  if (!value) return "#";
  const trimmed = value.trim();
  // Browsers drop tabs and newlines inside a scheme ("java\tscript:"), so test with them removed.
  const scheme = trimmed.replace(/[\u0000-\u0020]/g, "").match(/^([a-z][a-z0-9+.-]*):/i)?.[1]?.toLowerCase();
  if (scheme && !["http", "https", "mailto"].includes(scheme)) return "#";
  if (name === "whatsapp") {
    const digits = trimmed.replace(/[^0-9]/g, "");
    const text = `Hi ${(displayName ?? "").trim() || "there"}, found you on PhotoGigs.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  if (name === "email") {
    const addr = trimmed.replace(/^mailto:/i, "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) return "#";
    return `mailto:${addr}`;
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

export function initials(p: Pick<PublicProfile, "first_name" | "last_name">): string {
  return `${p.first_name?.[0] ?? ""}${p.last_name?.[0] ?? ""}`.toUpperCase() || "HR";
}

export function fullName(p: Pick<PublicProfile, "first_name" | "last_name">): string {
  return `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim();
}

export type JobMessage = {
  id: string;
  jobId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type JobReview = {
  id: string;
  jobId: string;
  authorId: string;
  subjectId: string;
  rating: number;
  body: string;
  createdAt: string;
};

export function unwrapList<T>(data: unknown): ListResult<T> {
  if (Array.isArray(data)) {
    return { items: data as T[], page: 1, totalPages: 1, total: data.length };
  }
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const items = (obj.data ?? obj.items ?? obj.results ?? []) as T[];
    const meta = (obj.meta ?? obj.pagination ?? {}) as Record<string, number>;
    return {
      items: Array.isArray(items) ? items : [],
      page: meta.page ?? Number(obj.page) ?? 1,
      totalPages: meta.totalPages ?? Number(obj.totalPages) ?? 1,
      total: meta.total ?? Number(obj.total) ?? (Array.isArray(items) ? items.length : 0),
    };
  }
  return { items: [], page: 1, totalPages: 1, total: 0 };
}
