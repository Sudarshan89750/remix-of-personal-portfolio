import type { Metadata } from "next";
import { UpcomingFeature } from "@/components/upcoming-feature";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Chat",
  description: "Job messages on PhotoGigs are an upcoming feature. Proposals and notifications are live.",
  path: "/chat",
  noIndex: true,
});

export default function ChatPage() {
  return (
    <UpcomingFeature
      title="Chat is upcoming."
      detail="You will message on a job from here."
    />
  );
}
