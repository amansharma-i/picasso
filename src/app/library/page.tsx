import type { Metadata } from "next";
import { LibraryClient } from "@/components/LibraryClient";
import { getSampleStories } from "@/lib/sample-stories";

export const metadata: Metadata = {
  title: "Story Library & Showcase",
  description:
    "Browse curated interactive fiction starters, search your generated narratives, remix genres and twists, and export stories to Markdown or PDF.",
  alternates: {
    canonical: "/library",
  },
  openGraph: {
    title: "Story Library & Showcase · Picasso",
    description:
      "Browse curated interactive fiction starters, search your generated narratives, remix genres and twists, and export stories to Markdown or PDF.",
    url: "/library",
  },
};

export default function LibraryPage() {
  const sampleStories = getSampleStories();
  return <LibraryClient sampleStories={sampleStories} />;
}
