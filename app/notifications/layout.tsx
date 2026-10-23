import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Notifications",
  description: "Your PhotoGigs notifications. Sign in required.",
  path: "/notifications",
  noIndex: true,
});

export default function NotificationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
