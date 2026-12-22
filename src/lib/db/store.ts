import crypto from "crypto";
import { connectMongo } from "@/lib/db/mongodb";
import {
  AnalyticsEventModel,
  DraftSnapshotModel,
  GoogleCaptchaApprovalModel,
  PromptCacheModel,
  RateLimitModel,
  StoryModel,
  UserModel,
} from "@/lib/db/models";
import type { AnalyticsSummary, DraftSnapshot, StoryConfig } from "@/lib/types";
import { generateId } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Analytics events
// ---------------------------------------------------------------------------
export type AnalyticsEventType =
  | "story_created"
  | "chapter_branched"
  | "story_remixed"
  | "story_exported"
  | "story_viewed"
  | "draft_saved"
  | "cache_hit"
  | "story_favorited"
  | "story_deleted"
  | "user_registered";

export async function logAnalyticsEvent(
  userId: string,
  eventType: AnalyticsEventType,
  opts?: { storyId?: string | null; genre?: string | null; metadata?: Record<string, unknown> }
): Promise<void> {
  try {
    await connectMongo();
    await AnalyticsEventModel.create({
      userId,
      eventType,
      storyId: opts?.storyId ?? null,
      genre: opts?.genre ?? null,
      metadata: opts?.metadata ?? {},
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("[MongoDB] Failed to log analytics event:", err);
  }
}

export async function getAnalyticsSummary(userId: string): Promise<AnalyticsSummary> {
  await connectMongo();

  const [
    eventCounts,
    draftsCount,
    genreAgg,
    dailyAgg,
    recentRows,
    usersTotal,
    storiesTotal,
    eventsTotal,
    draftsTotal,
    cacheTotal,
    rateLimitsTotal,
  ] = await Promise.all([
    AnalyticsEventModel.aggregate<{ _id: string; count: number }>([
      { $match: { userId } },
      { $group: { _id: "$eventType", count: { $sum: 1 } } },
    ]),
    DraftSnapshotModel.countDocuments({ userId }),
    AnalyticsEventModel.aggregate<{ _id: string; count: number }>([
      {
        $match: {
          userId,
          genre: { $ne: null },
          eventType: { $in: ["story_created", "story_remixed"] },
        },
      },
      { $group: { _id: "$genre", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AnalyticsEventModel.aggregate<{ _id: string; count: number }>([
      { $match: { userId } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 14 },
    ]),
    AnalyticsEventModel.find({ userId }).sort({ createdAt: -1 }).limit(15).lean(),
    UserModel.countDocuments(),
    StoryModel.countDocuments(),
    AnalyticsEventModel.countDocuments(),
    DraftSnapshotModel.countDocuments(),
    PromptCacheModel.countDocuments(),
    RateLimitModel.countDocuments(),
  ]);

  const countMap = new Map(eventCounts.map((e) => [e._id, e.count]));
  const getCount = (t: AnalyticsEventType) => countMap.get(t) ?? 0;

  const dailyMap = new Map(dailyAgg.map((d) => [d._id, d.count]));
  const dailyActivity: Array<{ date: string; count: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyActivity.push({ date: key, count: dailyMap.get(key) ?? 0 });
  }

  return {
    totals: {
      storiesCreated: getCount("story_created"),
      chaptersGenerated: getCount("story_created") + getCount("chapter_branched"),
      branchesExplored: getCount("chapter_branched"),
      remixesMade: getCount("story_remixed"),
      exportsCompleted: getCount("story_exported"),
      totalViews: getCount("story_viewed"),
      cacheHits: getCount("cache_hit"),
      draftsSaved: draftsCount,
    },
    genreBreakdown: genreAgg.map((g) => ({ genre: g._id, count: g.count })),
    dailyActivity,
    recentEvents: recentRows.map((row) => ({
      id: String(row._id),
      eventType: row.eventType,
      storyId: row.storyId ?? null,
      metadata: (row.metadata as Record<string, unknown>) || {},
      createdAt:
        row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    })),
    dbStats: {
      engine: "MongoDB",
      collectionCounts: {
        users: usersTotal,
        stories: storiesTotal,
        analytics_events: eventsTotal,
        draft_snapshots: draftsTotal,
        prompt_cache: cacheTotal,
        rate_limits: rateLimitsTotal,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Draft Snapshots
// ---------------------------------------------------------------------------
export async function listDrafts(userId: string): Promise<DraftSnapshot[]> {
  await connectMongo();
  const rows = await DraftSnapshotModel.find({ userId })
    .sort({ updatedAt: -1 })
    .limit(20)
    .lean();

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    title: row.title,
    payload: (row.payload || {}) as Partial<StoryConfig>,
    updatedAt:
      row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  }));
}

export async function upsertDraft(
  userId: string,
  title: string,
  payload: Record<string, unknown>,
  existingId?: string
): Promise<DraftSnapshot> {
  await connectMongo();
  const id = existingId || generateId("draft");
  const now = new Date();
  const cleanTitle = title || "Untitled Draft";

  await DraftSnapshotModel.findOneAndUpdate(
    { id, userId },
    { $set: { title: cleanTitle, payload, updatedAt: now }, $setOnInsert: { id, userId } },
    { upsert: true, new: true }
  );

  return {
    id,
    userId,
    title: cleanTitle,
    payload: payload as Partial<StoryConfig>,
    updatedAt: now.toISOString(),
  };
}

export async function deleteDraft(userId: string, id: string): Promise<boolean> {
  await connectMongo();
  const res = await DraftSnapshotModel.deleteOne({ id, userId });
  return res.deletedCount > 0;
}

// ---------------------------------------------------------------------------
// Prompt Cache (SHA-256 keyed with TTL)
// ---------------------------------------------------------------------------
export function hashPromptPayload(payload: unknown): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
}

export async function getCachedPromptResponse<T>(promptHash: string): Promise<{
  data: T;
  provider: string;
  model: string;
} | null> {
  try {
    await connectMongo();
    const row = await PromptCacheModel.findOneAndUpdate(
      { promptHash, expiresAt: { $gt: new Date() } },
      { $inc: { hitCount: 1 } },
      { new: true }
    ).lean();

    if (!row) return null;
    return {
      data: row.response as T,
      provider: row.provider,
      model: row.model,
    };
  } catch {
    return null;
  }
}

export async function setCachedPromptResponse(
  promptHash: string,
  provider: string,
  model: string,
  data: unknown,
  ttlMinutes = 60
): Promise<void> {
  try {
    await connectMongo();
    const expiresAt = new Date(Date.now() + ttlMinutes * 60_000);
    await PromptCacheModel.findOneAndUpdate(
      { promptHash },
      {
        $set: {
          provider,
          model,
          response: data,
          expiresAt,
        },
        $setOnInsert: {
          hitCount: 0,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  } catch (err) {
    console.error("[MongoDB] Failed to cache prompt:", err);
  }
}

// ---------------------------------------------------------------------------
// Google OAuth Captcha Approvals (single-use, bound to Auth.js state)
// ---------------------------------------------------------------------------
function googleStateHash(state: string): string {
  return crypto.createHash("sha256").update(state).digest("hex");
}

export async function recordGoogleCaptchaApproval(state: string): Promise<void> {
  await connectMongo();
  const expiresAt = new Date(Date.now() + 15 * 60_000);
  await GoogleCaptchaApprovalModel.findOneAndUpdate(
    { stateHash: googleStateHash(state) },
    { $set: { expiresAt } },
    { upsert: true }
  );
}

export async function consumeGoogleCaptchaApproval(state: string): Promise<boolean> {
  await connectMongo();
  const deleted = await GoogleCaptchaApprovalModel.findOneAndDelete({
    stateHash: googleStateHash(state),
    expiresAt: { $gt: new Date() },
  }).lean();
  return Boolean(deleted);
}

// ---------------------------------------------------------------------------
// Sliding Window Rate Limiting (with in-memory fallback if DB unreachable)
// ---------------------------------------------------------------------------
const memRateLimits = new Map<string, number>();

export async function checkRateLimit(
  bucketKey: string,
  maxRequests = 20,
  windowSeconds = 60
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowSec / windowSeconds) * windowSeconds;
  const resetAt = (windowStart + windowSeconds) * 1000;
  const expiresAt = new Date((windowStart + windowSeconds * 2) * 1000);

  try {
    await connectMongo();
    const doc = await RateLimitModel.findOneAndUpdate(
      { bucketKey, windowStart },
      { $inc: { requestCount: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, new: true }
    ).lean();

    const count = doc?.requestCount ?? 1;
    return {
      allowed: count <= maxRequests,
      remaining: Math.max(0, maxRequests - count),
      resetAt,
    };
  } catch (err) {
    console.warn("[MongoDB] Falling back to in-memory rate limit:", err);
    const key = `${bucketKey}:${windowStart}`;
    const count = (memRateLimits.get(key) ?? 0) + 1;
    memRateLimits.set(key, count);
    if (memRateLimits.size > 500) {
      memRateLimits.clear();
    }
    return {
      allowed: count <= maxRequests,
      remaining: Math.max(0, maxRequests - count),
      resetAt,
    };
  }
}
