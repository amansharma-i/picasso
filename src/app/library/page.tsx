import type { Metadata } from "next";
import { LibraryClient } from "@/components/LibraryClient";
import { getSampleStories } from "@/lib/sample-stories";

export const metadata: Metadata = {
  title: "Library",
  description: "Search, filter, favorite, remix, and export your bespoke stories.",
};

export default function LibraryPage() {
  const sampleStories = getSampleStories();
  return <LibraryClient sampleStories={sampleStories} />;
}
