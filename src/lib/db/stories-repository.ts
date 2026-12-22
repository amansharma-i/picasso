import { connectMongo } from "@/lib/db/mongodb";
import { StoryModel, type IStory } from "@/lib/db/models";
import type { StoryDocument } from "@/lib/types";
import { getSampleStories } from "@/lib/sample-stories";

export interface StoryListFilters {
  search?: string;
  genre?: string;
  favorite?: boolean;
  tag?: string;
}

function toDto(doc: IStory): StoryDocument {
  return {
    id: doc.id,
    slug: doc.slug,
    userId: doc.userId,
    authorName: doc.authorName,
    authorImage: doc.authorImage ?? null,
    title: doc.title,
    tagline: doc.tagline,
    genre: doc.genre,
    tone: doc.tone,
    tags: doc.tags ?? [],
    isFavorite: Boolean(doc.isFavorite),
    isPublic: Boolean(doc.isPublic),
    coverAccent: doc.coverAccent || "#d99a3e",
    config: doc.config,
    chapters: doc.chapters ?? [],
    activePath: doc.activePath ?? [],
    remixedFromId: doc.remixedFromId ?? null,
    remixedFromTitle: doc.remixedFromTitle ?? null,
    totalWordCount: doc.totalWordCount ?? 0,
    provider: doc.provider || "gemini",
    storageSource: "mongodb",
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
  };
}

export async function listStories(
  userId: string,
  filters?: StoryListFilters
): Promise<StoryDocument[]> {
  await connectMongo();
  const query: Record<string, unknown> = { userId };

  if (filters?.genre && filters.genre !== "All") {
    query.genre = filters.genre;
  }
  if (filters?.favorite) {
    query.isFavorite = true;
  }
  if (filters?.tag) {
    query.tags = { $in: [filters.tag] };
  }
  if (filters?.search?.trim()) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { title: regex },
      { tagline: regex },
      { genre: regex },
      { "config.premise": regex },
      { tags: regex },
    ];
  }

  const docs = await StoryModel.find(query).sort({ updatedAt: -1 }).limit(100).lean();
  return docs.map((d) => toDto(d as unknown as IStory));
}

export async function getStoryById(
  id: string,
  requesterUserId: string | null
): Promise<StoryDocument | null> {
  const sample = getSampleStories().find((s) => s.id === id || s.slug === id);
  if (sample) return sample;

  await connectMongo();
  const doc = await StoryModel.findOne({ $or: [{ id }, { slug: id }] }).lean();
  if (!doc) return null;

  const dto = toDto(doc as unknown as IStory);
  // Private stories strictly require a matching authenticated requesterUserId
  if (dto.isPublic || (requesterUserId && dto.userId === requesterUserId)) {
    return dto;
  }
  return null;
}

export async function createStory(story: StoryDocument): Promise<StoryDocument> {
  await connectMongo();
  const created = await StoryModel.create({
    id: story.id,
    slug: story.slug,
    userId: story.userId,
    authorName: story.authorName,
    authorImage: story.authorImage ?? null,
    title: story.title,
    tagline: story.tagline,
    genre: story.genre,
    tone: story.tone,
    tags: story.tags,
    isFavorite: story.isFavorite,
    isPublic: story.isPublic,
    coverAccent: story.coverAccent,
    config: story.config,
    chapters: story.chapters,
    activePath: story.activePath,
    remixedFromId: story.remixedFromId ?? null,
    remixedFromTitle: story.remixedFromTitle ?? null,
    totalWordCount: story.totalWordCount,
    provider: story.provider,
  });

  return toDto(created.toObject() as unknown as IStory);
}

export async function saveStory(story: StoryDocument): Promise<StoryDocument> {
  await connectMongo();
  const updated = await StoryModel.findOneAndUpdate(
    { id: story.id, userId: story.userId },
    {
      $set: {
        slug: story.slug,
        title: story.title,
        tagline: story.tagline,
        genre: story.genre,
        tone: story.tone,
        tags: story.tags,
        isFavorite: story.isFavorite,
        isPublic: story.isPublic,
        coverAccent: story.coverAccent,
        config: story.config,
        chapters: story.chapters,
        activePath: story.activePath,
        totalWordCount: story.totalWordCount,
        provider: story.provider,
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    throw new Error("Story not found or access denied.");
  }
  return toDto(updated as unknown as IStory);
}

export async function deleteStory(userId: string, id: string): Promise<boolean> {
  await connectMongo();
  const res = await StoryModel.deleteOne({ id, userId });
  return res.deletedCount > 0;
}
