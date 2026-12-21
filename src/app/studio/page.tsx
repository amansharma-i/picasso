import { Suspense } from "react";
import type { Metadata } from "next";
import { StudioClient } from "@/components/StudioClient";
import { getCapabilities } from "@/lib/env";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Story Studio",
  description: "Compose unique AI narratives with custom tone, characters, world lore, and branching choices.",
};

export default function StudioPage() {
  const capabilities = getCapabilities();

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-amber-300" />
        </div>
      }
    >
      <StudioClient capabilities={capabilities} />
    </Suspense>
  );
}
