import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ReaderClient } from "@/components/ReaderClient";
import { getStoryById } from "@/lib/db/stories-repository";
import { resolveActor } from "@/lib/auth-helper";
import { SITE_NAME, absoluteUrl, serializeJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const actor = await resolveActor();
  const story = await getStoryById(id, actor?.userId ?? null);

  if (!story) {
    return {
      title: "Story Not Found",
      robots: { index: false, follow: false },
    };
  }

  const isIndexable = story.storageSource === "sample" || story.isPublic;
  const canonicalPath = `/story/${story.id}`;

  return {
    title: story.title,
    description: story.tagline || story.config.premise.slice(0, 155),
    keywords: [story.genre, story.tone, ...story.tags, "interactive story", SITE_NAME],
    alternates: {
      canonical: canonicalPath,
    },
    robots: isIndexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "article",
      title: `${story.title} · ${SITE_NAME}`,
      description: story.tagline,
      url: absoluteUrl(canonicalPath),
      publishedTime: story.createdAt,
      modifiedTime: story.updatedAt,
      authors: [story.authorName],
      tags: story.tags,
      images: [
        {
          url: absoluteUrl("/opengraph-image"),
          width: 1200,
          height: 630,
          alt: story.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${story.title} · ${SITE_NAME}`,
      description: story.tagline,
      images: [absoluteUrl("/opengraph-image")],
    },
  };
}

async function StoryLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await resolveActor();
  const story = await getStoryById(id, actor?.userId ?? null);

  if (!story) {
    notFound();
  }

  const storySchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: story.title,
    headline: story.title,
    abstract: story.tagline,
    genre: story.genre,
    keywords: story.tags.join(", "),
    inLanguage: "en",
    wordCount: story.totalWordCount,
    datePublished: story.createdAt,
    dateModified: story.updatedAt,
    url: absoluteUrl(`/story/${story.id}`),
    author: {
      "@type": "Person",
      name: story.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(storySchema) }}
      />
      <ReaderClient initialStory={story} />
    </>
  );
}

export default function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[65vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#8a847a]" strokeWidth={1.5} />
        </div>
      }
    >
      <StoryLoader params={params} />
    </Suspense>
  );
}
