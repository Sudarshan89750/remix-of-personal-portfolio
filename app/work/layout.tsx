import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Work",
  description: "Post jobs and review proposals on PhotoGigs. Sign in required.",
  path: "/work",
  noIndex: true,
});

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
