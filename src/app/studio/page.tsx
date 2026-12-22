import { Suspense } from "react";
import type { Metadata } from "next";
import { StudioClient } from "@/components/StudioClient";
import { getCapabilities } from "@/lib/env";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "AI Story Studio",
  description:
    "Compose unique AI-generated stories with custom genre, tone, voice, characters, world lore, and interactive branching choices.",
  alternates: {
    canonical: "/studio",
  },
  openGraph: {
    title: "AI Story Studio · Picasso",
    description:
      "Compose unique AI-generated stories with custom genre, tone, voice, characters, world lore, and interactive branching choices.",
    url: "/studio",
  },
};

export default function StudioPage() {
  const capabilities = getCapabilities();

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#8a847a]" strokeWidth={1.5} />
        </div>
      }
    >
      <StudioClient capabilities={capabilities} />
    </Suspense>
  );
}
