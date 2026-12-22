import { NextRequest, NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { createStory, getStoryById } from "@/lib/db/stories-repository";
import { checkRateLimit, logAnalyticsEvent } from "@/lib/db/store";
import { remixStorySchema } from "@/lib/validation";
import { generateStoryWithCache } from "@/lib/ai";
import { countWords, generateId, slugify } from "@/lib/utils";
import type { StoryChapter, StoryConfig, StoryDocument } from "@/lib/types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in to remix stories." }, { status: 401 });
  }

  const rl = await checkRateLimit(`remix:${actor.userId}`, 15, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please wait a moment before remixing again." }, { status: 429 });
  }

  try {
    const source = await getStoryById(id, actor.userId);
    if (!source) {
      return NextResponse.json({ error: "Source story not found." }, { status: 404 });
    }

    const body = await req.json();
    const parsed = remixStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid remix options." },
        { status: 400 }
      );
    }

    const opts = parsed.data;
    const remixedConfig: StoryConfig = {
      ...source.config,
      genre: opts.genre ?? source.config.genre,
      tone: opts.tone ?? source.config.tone,
      pov: opts.pov ?? source.config.pov,
      voiceStyle: opts.voiceStyle?.trim() || source.config.voiceStyle,
      twistSeed: opts.twistSeed?.trim() || source.config.twistSeed,
    };

    const titleHint = opts.titleHint?.trim() || `${source.title} (Remix)`;
    const { result } = await generateStoryWithCache(actor.userId, remixedConfig, titleHint);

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

    const newStory: StoryDocument = {
      id: generateId("story"),
      slug: `${slugify(result.title) || "remix"}-${Math.random().toString(36).slice(2, 6)}`,
      userId: actor.userId,
      authorName: actor.name,
      authorImage: actor.image,
      title: result.title,
      tagline: result.tagline,
      genre: remixedConfig.genre,
      tone: remixedConfig.tone,
      tags: Array.from(new Set(["remix", ...source.tags, ...result.suggestedTags])).slice(0, 8),
      isFavorite: false,
      isPublic: false,
      coverAccent: result.coverAccent,
      config: remixedConfig,
      chapters: [openingChapter],
      activePath: [chapterId],
      remixedFromId: source.id,
      remixedFromTitle: source.title,
      totalWordCount: wordCount,
      provider: result.provider,
      storageSource: "mongodb",
      createdAt: now,
      updatedAt: now,
    };

    const saved = await createStory(newStory);

    await logAnalyticsEvent(actor.userId, "story_remixed", {
      storyId: saved.id,
      genre: saved.genre,
      metadata: {
        sourceId: source.id,
        sourceTitle: source.title,
        newTitle: saved.title,
      },
    });

    return NextResponse.json({ story: saved }, { status: 201 });
  } catch (err) {
    console.error("[API POST /api/stories/[id]/remix]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to remix story." },
      { status: 500 }
    );
  }
}
