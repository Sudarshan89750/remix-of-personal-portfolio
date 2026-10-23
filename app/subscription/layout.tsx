import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Subscription",
  description: "PhotoGigs plans. Checkout is upcoming. Sign in required.",
  path: "/subscription",
  noIndex: true,
});

export default function SubscriptionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
