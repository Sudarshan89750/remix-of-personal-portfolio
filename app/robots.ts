import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/** Public HTML only. Disallow "/" is the default; Allow carves these paths back out. */
const PUBLIC_PATHS = [
  "/",
  "/about",
  "/browse",
  "/contact",
  "/loans",
  "/loans/",
  "/business",
  "/login",
  "/signup",
  "/forgot-password",
  "/verify",
  "/privacy",
  "/terms",
  "/upcoming",
  "/llms.txt",
  "/talent/",
];

const AGENTS = ["*", "GPTBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"];

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: AGENTS.map((userAgent) => ({
      userAgent,
      allow: PUBLIC_PATHS,
      disallow: ["/", "/talent"],
    })),
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
