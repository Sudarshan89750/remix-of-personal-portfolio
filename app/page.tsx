import { HomePage } from "@/components/home-page";
import { JsonLd } from "@/components/json-ld";
import { organizationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "PhotoGigs: post a job, hire a photographer.",
  description:
    "PhotoGigs is a photographer directory and a job board in India. Post a brief, send a proposal, accept one. Public profiles can be read without an account.",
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
