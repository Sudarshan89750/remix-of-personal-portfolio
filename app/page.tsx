import { HomePage } from "@/components/home-page";
import { JsonLd } from "@/components/json-ld";
import { organizationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "PhotoGigs — A new way to work.",
  description:
    "Hire creative talent and find flexible work in India. Post jobs, apply with proposals, and build outside the nine-to-five — PhotoGigs.",
  path: "/",
});

export default function Page() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <HomePage />
    </>
  );
}
