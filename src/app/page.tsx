import type { Metadata } from "next";
import { LandingView } from "@/components/LandingView";
import { getCapabilities } from "@/lib/env";
import { getSampleStories } from "@/lib/sample-stories";
import {
  LANDING_FAQS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  absoluteUrl,
  serializeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const featuredStories = getSampleStories();
  const capabilities = getCapabilities();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      potentialAction: {
        "@type": "SearchAction",
        target: `${absoluteUrl("/library")}?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `${SITE_NAME} — AI Narrative & Interactive Story Studio`,
      applicationCategory: "CreativeWork",
      operatingSystem: "Web",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      image: absoluteUrl("/opengraph-image"),
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "AI multi-chapter story generation",
        "Interactive branching narrative choices",
        "Custom characters, tone, POV, and world lore",
        "One-click Story Remix",
        "Markdown and print-ready PDF export",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: LANDING_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <>
      {jsonLd.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
      ))}
      <LandingView featuredStories={featuredStories} capabilities={capabilities} />
    </>
  );
}
