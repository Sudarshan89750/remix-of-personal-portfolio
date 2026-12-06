import type { Metadata } from "next";

/** Canonical production origin for PhotoGigs (GSC property + sitemap host). */
const CANONICAL_ORIGIN = "https://www.photogigs.in";

/**
 * Canonical site origin — set NEXT_PUBLIC_SITE_URL in production.
 * Must match the Search Console property host or every sitemap URL is rejected
 * as "URL not allowed" (e.g. sitemap on .in listing .com URLs).
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) {
    try {
      const host = new URL(configured).hostname.replace(/^www\./, "");
      /* Live site + GSC are photogigs.in — never emit photogigs.com in SEO surfaces */
      if (host === "photogigs.com") return CANONICAL_ORIGIN;
    } catch {
      /* fall through */
    }
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    return CANONICAL_ORIGIN;
  }
  return "http://localhost:3001";
}

export const SITE = {
  name: "PhotoGigs",
  legalName: "PhotoGigs",
  tagline: "Post the brief. Hire the creator.",
  description:
    "PhotoGigs is an India marketplace to hire content creators, social media managers, video editors, writers, designers, and related talent. Post a job, send a proposal, hire, and pay each other off-site.",
  locale: "en_IN",
  language: "en-IN",
  // GEO — primary market
  geo: {
    region: "IN-MH",
    placename: "Mumbai, India",
    position: "19.0760;72.8777",
    icbm: "19.0760, 72.8777",
    country: "IN",
  },
  keywords: [
    "PhotoGigs",
    "hire content creators India",
    "social media manager jobs India",
    "video editor freelancers Mumbai",
    "UGC creators India",
    "content creator marketplace India",
    "social media management gigs",
    "reel editors India",
    "caption writers India",
    "influencer hiring India",
    "Upwork alternative India creators",
  ],
} as const;

type PageMetaInput = {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
  /** When noIndex, still let crawlers follow links on the page. */
  follow?: boolean;
  omitCanonical?: boolean;
  ogType?: "website" | "article";
};

export function pageMetadata({
  title,
  description,
  path = "/",
  keywords,
  noIndex,
  follow,
  omitCanonical,
  ogType = "website",
}: PageMetaInput): Metadata {
  const url = `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const fullTitle = title.includes("PhotoGigs") ? title : `${title} | PhotoGigs`;
  const mayFollow = noIndex ? (follow ?? false) : true;

  return {
    title: title.includes(SITE.name) ? { absolute: fullTitle } : title,
    description,
    keywords: keywords ?? [...SITE.keywords],
    alternates: omitCanonical ? undefined : { canonical: url },
    robots: noIndex
      ? { index: false, follow: mayFollow, googleBot: { index: false, follow: mayFollow } }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    openGraph: {
      type: ogType,
      locale: SITE.locale,
      url,
      siteName: SITE.name,
      title: fullTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
    other: {
      "geo.region": SITE.geo.region,
      "geo.placename": SITE.geo.placename,
      "geo.position": SITE.geo.position,
      ICBM: SITE.geo.icbm,
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    legalName: SITE.legalName,
    url: siteUrl(),
    logo: `${siteUrl()}/opengraph-image`,
    description: SITE.description,
    foundingLocation: {
      "@type": "Place",
      name: SITE.geo.placename,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mumbai",
        addressCountry: SITE.geo.country,
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 19.076,
        longitude: 72.8777,
      },
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: siteUrl(),
    description: SITE.description,
    inLanguage: SITE.language,
    publisher: { "@type": "Organization", name: SITE.name },
  };
}

export function webPageJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  type?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": opts.type ?? "WebPage",
    name: opts.name,
    description: opts.description,
    url: `${siteUrl()}${opts.path}`,
    isPartOf: { "@type": "WebSite", name: SITE.name, url: siteUrl() },
    about: { "@type": "Organization", name: SITE.name },
    inLanguage: SITE.language,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl()}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

export function faqPageJsonLd(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function serviceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "PhotoGigs creator hiring board",
    serviceType: "Creative talent marketplace",
    provider: { "@type": "Organization", name: SITE.name, url: siteUrl() },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "AdministrativeArea", name: "Maharashtra" },
      { "@type": "City", name: "Mumbai" },
    ],
    description: SITE.description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      description: "Posting and proposals are free. Payment stays between the client and the creator.",
    },
  };
}
