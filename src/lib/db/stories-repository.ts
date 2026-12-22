import {
  sqliteDeleteStory,
  sqliteGetStoryById,
  sqliteListStories,
  sqliteSaveStory,
} from "@/lib/db/sqlite";
import type { StoryDocument } from "@/lib/types";
import { getSampleStories } from "@/lib/sample-stories";

export interface StoryListFilters {
  search?: string;
  genre?: string;
  favorite?: boolean;
  tag?: string;
}

export async function listStories(
  userId: string,
  filters?: StoryListFilters
): Promise<StoryDocument[]> {
  return sqliteListStories(userId, filters);
}

export async function getStoryById(
  id: string,
  requesterUserId?: string | null
): Promise<StoryDocument | null> {
  const sample = getSampleStories().find((s) => s.id === id || s.slug === id);
  if (sample) return sample;

  const local = sqliteGetStoryById(id);
  if (!local) return null;
  if (local.isPublic || (requesterUserId && local.userId === requesterUserId)) {
    return local;
  }
  return null;
}

export async function createStory(story: StoryDocument): Promise<StoryDocument> {
  return sqliteSaveStory({ ...story, storageSource: "sqlite" });
}

export async function saveStory(story: StoryDocument): Promise<StoryDocument> {
  return sqliteSaveStory({ ...story, storageSource: "sqlite" });
}

export async function deleteStory(userId: string, id: string): Promise<boolean> {
  return sqliteDeleteStory(userId, id);
}
