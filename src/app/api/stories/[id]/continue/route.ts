import { NextRequest, NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { getStoryById, saveStory } from "@/lib/db/stories-repository";
import { checkRateLimit, logAnalyticsEvent } from "@/lib/db/store";
import { continueStorySchema } from "@/lib/validation";
import { continueChapterWithAI } from "@/lib/ai";
import { countWords, generateId } from "@/lib/utils";
import type { StoryChapter } from "@/lib/types";

function buildLineage(chapters: StoryChapter[], targetId: string): StoryChapter[] {
  const byId = new Map(chapters.map((c) => [c.id, c]));
  const lineage: StoryChapter[] = [];
  let cursor = byId.get(targetId);
  while (cursor) {
    lineage.unshift(cursor);
    cursor = cursor.parentChapterId ? byId.get(cursor.parentChapterId) : undefined;
  }
  return lineage;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Please sign in to branch chapters." }, { status: 401 });
  }

  const rl = await checkRateLimit(`branch:${actor.userId}`, 20, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit reached. Please pause a few seconds." }, { status: 429 });
  }

  try {
    const story = await getStoryById(id, actor.userId);
    if (!story) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }
    if (story.storageSource === "sample") {
      return NextResponse.json(
        { error: "Remix this showcase story first to branch your own edition!" },
        { status: 403 }
      );
    }
    if (story.userId !== actor.userId) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = continueStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid branch payload." },
        { status: 400 }
      );
    }

    const { parentChapterId, choiceId, branchLabel, customDirection, toneShift } = parsed.data;
    const lineage = buildLineage(story.chapters, parentChapterId);
    if (lineage.length === 0) {
      return NextResponse.json({ error: "Parent chapter not found." }, { status: 404 });
    }

    const parent = lineage[lineage.length - 1];
    const selectedChoice = choiceId ? parent.choices.find((c) => c.id === choiceId) : undefined;
    const chosenDirection =
      customDirection?.trim() ||
      (selectedChoice ? `${selectedChoice.label} — ${selectedChoice.description}` : branchLabel) ||
      "Continue the narrative with heightened tension.";

    const label =
      branchLabel?.trim() ||
      selectedChoice?.label ||
      (customDirection ? customDirection.slice(0, 60) : `Branch ${story.chapters.length + 1}`);

    const generated = await continueChapterWithAI({
      config: story.config,
      storyTitle: story.title,
      previousChapters: lineage,
      chosenDirection,
      toneShift,
    });

    const newChapterId = generateId("ch");
    const wordCount = countWords(generated.content);
    const newChapter: StoryChapter = {
      id: newChapterId,
      chapterNumber: lineage.length + 1,
      parentChapterId: parent.id,
      branchLabel: label,
      title: generated.chapterTitle,
      content: generated.content,
      summary: generated.summary,
      choices: generated.choices,
      wordCount,
      createdAt: new Date().toISOString(),
      provider: generated.provider,
      model: generated.model,
    };

    const nextChapters = [...story.chapters, newChapter];
    const nextActivePath = [...lineage.map((c) => c.id), newChapterId];
    const totalWordCount = nextChapters.reduce((acc, ch) => acc + ch.wordCount, 0);

    const saved = await saveStory({
      ...story,
      chapters: nextChapters,
      activePath: nextActivePath,
      totalWordCount,
      updatedAt: new Date().toISOString(),
    });

    await logAnalyticsEvent(actor.userId, "chapter_branched", {
      storyId: saved.id,
      genre: saved.genre,
      metadata: {
        title: saved.title,
        chapterNumber: newChapter.chapterNumber,
        branchLabel: label,
        provider: newChapter.provider,
      },
    });

    return NextResponse.json({ story: saved, newChapter }, { status: 201 });
  } catch (err) {
    console.error("[API POST /api/stories/[id]/continue]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate next chapter." },
      { status: 500 }
    );
  }
}
