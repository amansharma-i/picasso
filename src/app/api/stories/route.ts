import { NextRequest, NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { createStoryRequestSchema } from "@/lib/validation";
import { createStory, listStories } from "@/lib/db/stories-repository";
import { checkRateLimit, logAnalyticsEvent } from "@/lib/db/sqlite";
import { generateStoryWithCache } from "@/lib/ai";
import { countWords, generateId, slugify } from "@/lib/utils";
import type { StoryChapter, StoryDocument } from "@/lib/types";

export async function GET(req: NextRequest) {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Please sign in with Google to view your library." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const genre = searchParams.get("genre") || undefined;
    const tag = searchParams.get("tag") || undefined;
    const favorite = searchParams.get("favorite") === "true";

    const stories = await listStories(actor.userId, { search, genre, tag, favorite });
    return NextResponse.json({
      stories,
      storageMode: "sqlite",
      isLocalPreview: actor.isLocalPreview,
    });
  } catch (err) {
    console.error("[API GET /api/stories]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load stories." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Please sign in with Google to create stories." }, { status: 401 });
  }

  const rl = checkRateLimit(`gen:${actor.userId}`, 15, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You're creating stories very fast! Please wait a moment and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createStoryRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid story input.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { config, titleHint, tags, isPublic } = parsed.data;
    const { result, cacheHit } = await generateStoryWithCache(actor.userId, config, titleHint);

    const chapterId = generateId("ch");
    const now = new Date().toISOString();
    const wordCount = countWords(result.content);

    const openingChapter: StoryChapter = {
      id: chapterId,
      chapterNumber: 1,
      parentChapterId: null,
      branchLabel: null,
      title: result.chapterTitle,
      content: result.content,
      summary: result.summary,
      choices: result.choices,
      wordCount,
      createdAt: now,
      provider: result.provider,
      model: result.model,
    };

    const mergedTags = Array.from(
      new Set([...(tags || []).map((t) => t.toLowerCase()), ...result.suggestedTags])
    ).slice(0, 8);

    const draftDoc: StoryDocument = {
      id: generateId("story"),
      slug: `${slugify(result.title) || "story"}-${Math.random().toString(36).slice(2, 6)}`,
      userId: actor.userId,
      authorName: actor.name,
      authorImage: actor.image,
      title: result.title,
      tagline: result.tagline,
      genre: config.genre,
      tone: config.tone,
      tags: mergedTags,
      isFavorite: false,
      isPublic,
      coverAccent: result.coverAccent,
      config,
      chapters: [openingChapter],
      activePath: [chapterId],
      totalWordCount: wordCount,
      provider: result.provider,
      storageSource: "sqlite",
      createdAt: now,
      updatedAt: now,
    };

    const saved = await createStory(draftDoc);

    logAnalyticsEvent(actor.userId, "story_created", {
      storyId: saved.id,
      genre: saved.genre,
      metadata: {
        title: saved.title,
        provider: saved.provider,
        wordCount,
        cacheHit,
      },
    });

    return NextResponse.json({ story: saved, cacheHit }, { status: 201 });
  } catch (err) {
    console.error("[API POST /api/stories]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Story generation failed." },
      { status: 500 }
    );
  }
}
