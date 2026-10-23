import type { Metadata } from "next";
import { UpcomingFeature } from "@/components/upcoming-feature";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Community",
  description: "The PhotoGigs community feed is an upcoming feature. The talent directory and jobs are live.",
  path: "/community",
  noIndex: true,
});

export default function CommunityPage() {
  return (
    <UpcomingFeature
      title="Community is upcoming."
      detail="A feed for the network will live here."
    />
  );
}
