import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { UpcomingFeature } from "@/components/upcoming-feature";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Upcoming",
  description:
    "What PhotoGigs ships next: payments, subscription checkout, chat, community, marketplace, photo upload, and hire channels. Jobs and proposals are live now.",
  path: "/upcoming",
  keywords: ["PhotoGigs upcoming", "hire photographers India", "photography gigs India"],
});

export default function UpcomingPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "PhotoGigs upcoming features",
          description: "Payments, checkout, chat, community, and marketplace are planned. Jobs and proposals are live.",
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
