import type { MetadataRoute } from "next";
import { getSampleStories } from "@/lib/sample-stories";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const sampleStories = getSampleStories();
  const baseDate = new Date("2026-12-21T00:00:00.000Z");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: baseDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/studio"),
      lastModified: baseDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/library"),
      lastModified: baseDate,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/privacy"),
      lastModified: baseDate,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/terms"),
      lastModified: baseDate,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const storyRoutes: MetadataRoute.Sitemap = sampleStories.map((story) => ({
    url: absoluteUrl(`/story/${story.id}`),
    lastModified: new Date(story.updatedAt),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...storyRoutes];
}
