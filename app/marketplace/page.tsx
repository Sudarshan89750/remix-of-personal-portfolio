import type { Metadata } from "next";
import { UpcomingFeature } from "@/components/upcoming-feature";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Marketplace",
  description: "PhotoGigs marketplace listings are an upcoming feature. Posting a job and applying are live.",
  path: "/marketplace",
  noIndex: true,
});

export default function MarketplacePage() {
  return (
    <UpcomingFeature
      title="Marketplace is upcoming."
      detail="Listings beyond a single job brief will live here."
    />
  );
}
