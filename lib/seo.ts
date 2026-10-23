import type { Metadata } from "next";

/** Canonical site origin — set NEXT_PUBLIC_SITE_URL in production. */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL is required in production");
  }
  return "http://localhost:3001";
}

export const SITE = {
  name: "PhotoGigs",
  legalName: "PhotoGigs",
  tagline: "A new way to work.",
  description:
    "PhotoGigs is a talent network for creators, hosts, and businesses in India — post work, find talent, submit proposals, and hire outside the nine-to-five.",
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
    "photography gigs India",
    "hire a photographer India",
    "freelance photography India",
    "hire creative talent Mumbai",
    "gig work India",
    "event photographer Mumbai",
    "campaign talent",
    "flexible work",
    "creator jobs",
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
