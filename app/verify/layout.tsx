import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Verify email",
  description: "Confirm your PhotoGigs email.",
  path: "/verify",
  noIndex: true,
});

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
