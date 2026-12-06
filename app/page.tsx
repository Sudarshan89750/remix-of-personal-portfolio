import { HomePage } from "@/components/home-page";
import { JsonLd } from "@/components/json-ld";
import { FAQ_ITEMS } from "@/lib/faq";
import {
  faqPageJsonLd,
  organizationJsonLd,
  pageMetadata,
  serviceJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

export const metadata = pageMetadata({
  title: "PhotoGigs: hire creators, editors, and social managers.",
  description:
    "PhotoGigs is a creator marketplace in India. Hire content creators, social media managers, editors, writers, and designers. Post a job, send a proposal, accept one. You pay each other off the site.",
  path: "/",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={[organizationJsonLd(), websiteJsonLd(), serviceJsonLd(), faqPageJsonLd(FAQ_ITEMS)]}
      />
      <HomePage />
    </>
  );
}
