import { NextRequest, NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { deleteStory, getStoryById, saveStory } from "@/lib/db/stories-repository";
import { logAnalyticsEvent } from "@/lib/db/store";
import { updateStorySchema } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActor();

  try {
    const story = await getStoryById(id, actor?.userId ?? null);
    if (!story) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }

    if (actor) {
      await logAnalyticsEvent(actor.userId, "story_viewed", {
        storyId: story.id,
        genre: story.genre,
        metadata: { title: story.title },
      });
    }

    return NextResponse.json({ story });
  } catch (err) {
    console.error("[API GET /api/stories/[id]]", err);
    return NextResponse.json({ error: "Failed to load story." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const existing = await getStoryById(id, actor.userId);
    if (!existing) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }
    if (existing.storageSource === "sample") {
      return NextResponse.json(
        { error: "Curated showcase stories are read-only. Remix it to make your own copy!" },
        { status: 403 }
      );
    }
    if (existing.userId !== actor.userId) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const updates = parsed.data;
    const nextStory = {
      ...existing,
      ...(updates.title !== undefined ? { title: updates.title } : {}),
      ...(updates.tagline !== undefined ? { tagline: updates.tagline } : {}),
      ...(updates.tags !== undefined ? { tags: updates.tags } : {}),
      ...(updates.isFavorite !== undefined ? { isFavorite: updates.isFavorite } : {}),
      ...(updates.isPublic !== undefined ? { isPublic: updates.isPublic } : {}),
      ...(updates.activePath !== undefined ? { activePath: updates.activePath } : {}),
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveStory(nextStory);
    if (updates.isFavorite === true && !existing.isFavorite) {
      await logAnalyticsEvent(actor.userId, "story_favorited", {
        storyId: saved.id,
        genre: saved.genre,
        metadata: { title: saved.title },
      });
    }

    return NextResponse.json({ story: saved });
  } catch (err) {
    console.error("[API PATCH /api/stories/[id]]", err);
    return NextResponse.json({ error: "Failed to update story." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const existing = await getStoryById(id, actor.userId);
    if (!existing) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }
    if (existing.storageSource === "sample") {
      return NextResponse.json({ error: "Curated showcase stories cannot be deleted." }, { status: 403 });
    }

    const deleted = await deleteStory(actor.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Story not found or unauthorized." }, { status: 404 });
    }

    await logAnalyticsEvent(actor.userId, "story_deleted", {
      storyId: id,
      genre: existing.genre,
      metadata: { title: existing.title },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API DELETE /api/stories/[id]]", err);
    return NextResponse.json({ error: "Failed to delete story." }, { status: 500 });
  }
}
