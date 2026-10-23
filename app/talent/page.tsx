import { TalentDirectory } from "@/components/talent-directory";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Talent",
  description: "The PhotoGigs talent directory is for signed-in members.",
  path: "/talent",
  noIndex: true,
});

export default function TalentPage() {
  return <TalentDirectory />;
}
