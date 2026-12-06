import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { UpcomingFeature } from "@/components/upcoming-feature";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Upcoming",
  description:
    "What PhotoGigs ships next: subscription checkout, community, marketplace, and hire channels. Jobs, proposals, job notes, and profile photos are live now.",
  path: "/upcoming",
  keywords: ["PhotoGigs upcoming", "hire photographers India", "photography gigs India"],
});

export default function UpcomingPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "PhotoGigs upcoming features",
          description: "On-site payments, subscription checkout, community, and marketplace are planned. Jobs, notes, invites, and reviews are live.",
          path: "/upcoming",
        })}
      />
      <UpcomingFeature
        title="What comes next."
        detail="These parts of PhotoGigs are named so you know they are planned."
      />
    </>
  );
}
