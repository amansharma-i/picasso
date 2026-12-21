import { LandingView } from "@/components/LandingView";
import { getCapabilities } from "@/lib/env";
import { getSampleStories } from "@/lib/sample-stories";

export default function HomePage() {
  const featuredStories = getSampleStories();
  const capabilities = getCapabilities();

  return <LandingView featuredStories={featuredStories} capabilities={capabilities} />;
}
