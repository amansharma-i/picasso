import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ReaderClient } from "@/components/ReaderClient";
import { getStoryById } from "@/lib/db/stories-repository";
import { resolveActor } from "@/lib/auth-helper";

async function StoryLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await resolveActor();
  const story = await getStoryById(id, actor?.userId ?? null);

  if (!story) {
    notFound();
  }

  return <ReaderClient initialStory={story} />;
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
          <Loader2 className="h-7 w-7 animate-spin text-amber-300" />
        </div>
      }
    >
      <StoryLoader params={params} />
    </Suspense>
  );
}
