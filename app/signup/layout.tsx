import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Join PhotoGigs",
  description:
    "Create a PhotoGigs account as talent or business — find flexible work or hire creative people in India.",
  path: "/signup",
});

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
