import Database from "better-sqlite3";
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { getEnv } from "@/lib/env";
import type { AnalyticsSummary, DraftSnapshot, StoryConfig, StoryDocument } from "@/lib/types";
import { generateId } from "@/lib/utils";

declare global {
  var __picassoSqlite: Database.Database | undefined;
}

function getResolvedDbPath(): string {
  const configured = getEnv().sqliteDbPath;
  return path.isAbsolute(configured)
    ? configured
    : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function ensureWritableDir(targetPath: string): string {
  const dir = path.dirname(targetPath);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return targetPath;
  } catch {
    // Fallback for read-only serverless filesystems (e.g., Vercel /var/task)
    const fallbackPath = path.join(os.tmpdir(), "picasso-local.db");
    const fallbackDir = path.dirname(fallbackPath);
    if (!fs.existsSync(fallbackDir)) {
      fs.mkdirSync(fallbackDir, { recursive: true });
    }
    console.warn(`[SQLite] Path "${targetPath}" is not writable. Falling back to "${fallbackPath}".`);
    return fallbackPath;
  }
}

export function getSqlite(): Database.Database {
  if (global.__picassoSqlite && global.__picassoSqlite.open) {
    return global.__picassoSqlite;
  }

  const dbPath = ensureWritableDir(getResolvedDbPath());

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  initSchema(db);
  global.__picassoSqlite = db;
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      image TEXT,
      provider TEXT NOT NULL DEFAULT 'credentials',
      provider_account_id TEXT,
      password_hash TEXT,
      last_login_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS stories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      genre TEXT NOT NULL,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      is_public INTEGER NOT NULL DEFAULT 0,
      doc_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_stories_user_updated ON stories(user_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_stories_genre ON stories(genre);
    CREATE INDEX IF NOT EXISTS idx_stories_slug ON stories(slug);

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      story_id TEXT,
      genre TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_events_user_created ON analytics_events(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_events_type ON analytics_events(event_type);

    CREATE TABLE IF NOT EXISTS draft_snapshots (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_drafts_user_updated ON draft_snapshots(user_id, updated_at DESC);

    CREATE TABLE IF NOT EXISTS prompt_cache (
      prompt_hash TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      response_json TEXT NOT NULL,
      hit_count INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS google_captcha_approvals (
      state_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      bucket_key TEXT NOT NULL,
      window_start INTEGER NOT NULL,
      request_count INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (bucket_key, window_start)
    );
  `);

  // One-time seamless migration from legacy table names if present
  const hasLegacyStories = db
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='sandbox_stories'`)
    .get();
  if (hasLegacyStories) {
    db.exec(`
      INSERT OR IGNORE INTO stories (id, slug, user_id, title, genre, is_favorite, is_public, doc_json, created_at, updated_at)
      SELECT id, id, user_id, title, genre, is_favorite, 0, doc_json, created_at, updated_at
      FROM sandbox_stories;
      DROP TABLE sandbox_stories;
    `);
  }

  const hasLegacyUsers = db
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='local_users'`)
    .get();
  if (hasLegacyUsers) {
    db.exec(`
      INSERT OR IGNORE INTO users (id, email, name, image, provider, provider_account_id, password_hash, last_login_at, created_at, updated_at)
      SELECT id, email, name, NULL, 'credentials', id, password_hash, created_at, created_at, created_at
      FROM local_users;
      DROP TABLE local_users;
    `);
  }
}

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

export function logAnalyticsEvent(
  userId: string,
  eventType: AnalyticsEventType,
  opts?: { storyId?: string | null; genre?: string | null; metadata?: Record<string, unknown> }
) {
  try {
    const db = getSqlite();
    db.prepare(
      `INSERT INTO analytics_events (user_id, event_type, story_id, genre, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      userId,
      eventType,
      opts?.storyId ?? null,
      opts?.genre ?? null,
      JSON.stringify(opts?.metadata ?? {}),
      new Date().toISOString()
    );
  } catch (err) {
    console.error("[SQLite] Failed to log analytics event:", err);
  }
}

export function getAnalyticsSummary(userId: string): AnalyticsSummary {
  const db = getSqlite();
  const dbPath = getResolvedDbPath();

  const countByType = (type: AnalyticsEventType): number => {
    const row = db
      .prepare(`SELECT COUNT(*) as c FROM analytics_events WHERE user_id = ? AND event_type = ?`)
      .get(userId, type) as { c: number } | undefined;
    return row?.c ?? 0;
  };

  const draftsCountRow = db
    .prepare(`SELECT COUNT(*) as c FROM draft_snapshots WHERE user_id = ?`)
    .get(userId) as { c: number } | undefined;

  const genreBreakdown = db
    .prepare(
      `SELECT genre, COUNT(*) as count
       FROM analytics_events
       WHERE user_id = ? AND genre IS NOT NULL AND event_type IN ('story_created', 'story_remixed')
       GROUP BY genre
       ORDER BY count DESC
       LIMIT 8`
    )
    .all(userId) as Array<{ genre: string; count: number }>;

  const dailyRaw = db
    .prepare(
      `SELECT substr(created_at, 1, 10) as date, COUNT(*) as count
       FROM analytics_events
       WHERE user_id = ?
       GROUP BY substr(created_at, 1, 10)
       ORDER BY date DESC
       LIMIT 14`
    )
    .all(userId) as Array<{ date: string; count: number }>;

  const dailyMap = new Map(dailyRaw.map((d) => [d.date, d.count]));
  const dailyActivity: Array<{ date: string; count: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyActivity.push({ date: key, count: dailyMap.get(key) ?? 0 });
  }

  const recentRows = db
    .prepare(
      `SELECT id, event_type, story_id, metadata_json, created_at
       FROM analytics_events
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 15`
    )
    .all(userId) as Array<{
    id: number;
    event_type: string;
    story_id: string | null;
    metadata_json: string;
    created_at: string;
  }>;

  const recentEvents = recentRows.map((row) => {
    let metadata: Record<string, unknown> = {};
    try {
      metadata = JSON.parse(row.metadata_json) as Record<string, unknown>;
    } catch {
      metadata = {};
    }
    return {
      id: row.id,
      eventType: row.event_type,
      storyId: row.story_id,
      metadata,
      createdAt: row.created_at,
    };
  });

  const journalMode = db.pragma("journal_mode", { simple: true }) as string;
  let sizeKb = 0;
  try {
    sizeKb = Math.round((fs.statSync(dbPath).size / 1024) * 10) / 10;
  } catch {
    sizeKb = 0;
  }

  const tableCount = (table: string): number => {
    const row = db.prepare(`SELECT COUNT(*) as c FROM ${table}`).get() as { c: number };
    return row.c;
  };

  return {
    totals: {
      storiesCreated: countByType("story_created"),
      chaptersGenerated: countByType("story_created") + countByType("chapter_branched"),
      branchesExplored: countByType("chapter_branched"),
      remixesMade: countByType("story_remixed"),
      exportsCompleted: countByType("story_exported"),
      totalViews: countByType("story_viewed"),
      cacheHits: countByType("cache_hit"),
      draftsSaved: draftsCountRow?.c ?? 0,
    },
    genreBreakdown,
    dailyActivity,
    recentEvents,
    sqliteStats: {
      dbPath: path.relative(process.cwd(), dbPath) || dbPath,
      sizeKb,
      walMode: journalMode.toLowerCase() === "wal",
      tableCounts: {
        users: tableCount("users"),
        stories: tableCount("stories"),
        analytics_events: tableCount("analytics_events"),
        draft_snapshots: tableCount("draft_snapshots"),
        prompt_cache: tableCount("prompt_cache"),
        rate_limits: tableCount("rate_limits"),
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Draft Snapshots
// ---------------------------------------------------------------------------
export function listDrafts(userId: string): DraftSnapshot[] {
  const db = getSqlite();
  const rows = db
    .prepare(
      `SELECT id, user_id, title, payload_json, updated_at
       FROM draft_snapshots
       WHERE user_id = ?
       ORDER BY updated_at DESC
       LIMIT 20`
    )
    .all(userId) as Array<{
    id: string;
    user_id: string;
    title: string;
    payload_json: string;
    updated_at: string;
  }>;

  return rows.map((row) => {
    let payload: Partial<StoryConfig> = {};
    try {
      payload = JSON.parse(row.payload_json) as Partial<StoryConfig>;
    } catch {
      payload = {};
    }
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      payload,
      updatedAt: row.updated_at,
    };
  });
}

export function upsertDraft(
  userId: string,
  title: string,
  payload: Record<string, unknown>,
  existingId?: string
): DraftSnapshot {
  const db = getSqlite();
  const id = existingId || generateId("draft");
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO draft_snapshots (id, user_id, title, payload_json, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title = excluded.title,
       payload_json = excluded.payload_json,
       updated_at = excluded.updated_at
     WHERE draft_snapshots.user_id = excluded.user_id`
  ).run(id, userId, title || "Untitled Draft", JSON.stringify(payload), now);

  return {
    id,
    userId,
    title: title || "Untitled Draft",
    payload: payload as Partial<StoryConfig>,
    updatedAt: now,
  };
}

export function deleteDraft(userId: string, id: string): boolean {
  const db = getSqlite();
  const result = db
    .prepare(`DELETE FROM draft_snapshots WHERE id = ? AND user_id = ?`)
    .run(id, userId);
  return result.changes > 0;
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

export function getCachedPromptResponse<T>(promptHash: string): {
  data: T;
  provider: string;
  model: string;
} | null {
  try {
    const db = getSqlite();
    const row = db
      .prepare(
        `SELECT response_json, provider, model, expires_at
         FROM prompt_cache
         WHERE prompt_hash = ?`
      )
      .get(promptHash) as
      | { response_json: string; provider: string; model: string; expires_at: string }
      | undefined;

    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare(`DELETE FROM prompt_cache WHERE prompt_hash = ?`).run(promptHash);
      return null;
    }

    db.prepare(`UPDATE prompt_cache SET hit_count = hit_count + 1 WHERE prompt_hash = ?`).run(
      promptHash
    );

    return {
      data: JSON.parse(row.response_json) as T,
      provider: row.provider,
      model: row.model,
    };
  } catch {
    return null;
  }
}

export function setCachedPromptResponse(
  promptHash: string,
  provider: string,
  model: string,
  data: unknown,
  ttlMinutes = 60
) {
  try {
    const db = getSqlite();
    const expiresAt = new Date(Date.now() + ttlMinutes * 60_000).toISOString();
    db.prepare(
      `INSERT INTO prompt_cache (prompt_hash, provider, model, response_json, hit_count, expires_at, created_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)
       ON CONFLICT(prompt_hash) DO UPDATE SET
         response_json = excluded.response_json,
         provider = excluded.provider,
         model = excluded.model,
         expires_at = excluded.expires_at`
    ).run(promptHash, provider, model, JSON.stringify(data), expiresAt, new Date().toISOString());
  } catch (err) {
    console.error("[SQLite] Failed to cache prompt:", err);
  }
}

function googleStateHash(state: string): string {
  return crypto.createHash("sha256").update(state).digest("hex");
}

export function recordGoogleCaptchaApproval(state: string): void {
  const db = getSqlite();
  const now = Date.now();
  db.prepare("DELETE FROM google_captcha_approvals WHERE expires_at <= ?").run(now);
  db.prepare("INSERT INTO google_captcha_approvals (state_hash, expires_at) VALUES (?, ?)")
    .run(googleStateHash(state), now + 15 * 60_000); // Match the Auth.js state cookie lifetime.
}

export function consumeGoogleCaptchaApproval(state: string): boolean {
  return getSqlite()
    .prepare("DELETE FROM google_captcha_approvals WHERE state_hash = ? AND expires_at > ?")
    .run(googleStateHash(state), Date.now()).changes === 1;
}

// ---------------------------------------------------------------------------
// Sliding Window Rate Limiting
// ---------------------------------------------------------------------------
// In-memory fallback used only if SQLite is unavailable on a restricted host
const memRateLimits = new Map<string, number>();

export function checkRateLimit(
  bucketKey: string,
  maxRequests = 20,
  windowSeconds = 60
): { allowed: boolean; remaining: number; resetAt: number } {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowSec / windowSeconds) * windowSeconds;
  const resetAt = (windowStart + windowSeconds) * 1000;

  try {
    const db = getSqlite();
    db.prepare(`DELETE FROM rate_limits WHERE window_start < ?`).run(windowStart - windowSeconds * 2);

    const row = db
      .prepare(
        `INSERT INTO rate_limits (bucket_key, window_start, request_count)
         VALUES (?, ?, 1)
         ON CONFLICT(bucket_key, window_start) DO UPDATE SET
           request_count = request_count + 1
         RETURNING request_count`
      )
      .get(bucketKey, windowStart) as { request_count: number };

    const count = row.request_count;
    return {
      allowed: count <= maxRequests,
      remaining: Math.max(0, maxRequests - count),
      resetAt,
    };
  } catch (err) {
    console.warn("[SQLite] Falling back to in-memory rate limit:", err);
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

// ---------------------------------------------------------------------------
// Primary Stories Store (SQLite)
// ---------------------------------------------------------------------------
export function sqliteListStories(
  userId: string,
  filters?: { search?: string; genre?: string; favorite?: boolean; tag?: string }
): StoryDocument[] {
  const db = getSqlite();
  const rows = db
    .prepare(
      `SELECT doc_json FROM stories
       WHERE user_id = ?
       ORDER BY updated_at DESC`
    )
    .all(userId) as Array<{ doc_json: string }>;

  let docs = rows
    .map((r): StoryDocument | null => {
      try {
        return { ...(JSON.parse(r.doc_json) as StoryDocument), storageSource: "sqlite" };
      } catch {
        return null;
      }
    })
    .filter((d): d is StoryDocument => d !== null);

  if (filters?.genre && filters.genre !== "All") {
    docs = docs.filter((d) => d.genre === filters.genre);
  }
  if (filters?.favorite) {
    docs = docs.filter((d) => d.isFavorite);
  }
  if (filters?.tag) {
    const tagLower = filters.tag.toLowerCase();
    docs = docs.filter((d) => d.tags.some((t) => t.toLowerCase() === tagLower));
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    docs = docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.genre.toLowerCase().includes(q) ||
        d.config.premise.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return docs;
}

export function sqliteGetStoryById(id: string): StoryDocument | null {
  const db = getSqlite();
  const row = db
    .prepare(`SELECT doc_json FROM stories WHERE id = ? OR slug = ? LIMIT 1`)
    .get(id, id) as { doc_json: string } | undefined;
  if (!row) return null;
  try {
    return { ...(JSON.parse(row.doc_json) as StoryDocument), storageSource: "sqlite" };
  } catch {
    return null;
  }
}

export function sqliteSaveStory(story: StoryDocument): StoryDocument {
  const db = getSqlite();
  const normalized: StoryDocument = { ...story, storageSource: "sqlite" };
  db.prepare(
    `INSERT INTO stories (id, slug, user_id, title, genre, is_favorite, is_public, doc_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       slug = excluded.slug,
       title = excluded.title,
       genre = excluded.genre,
       is_favorite = excluded.is_favorite,
       is_public = excluded.is_public,
       doc_json = excluded.doc_json,
       updated_at = excluded.updated_at`
  ).run(
    normalized.id,
    normalized.slug,
    normalized.userId,
    normalized.title,
    normalized.genre,
    normalized.isFavorite ? 1 : 0,
    normalized.isPublic ? 1 : 0,
    JSON.stringify(normalized),
    normalized.createdAt,
    normalized.updatedAt
  );
  return normalized;
}

export function sqliteDeleteStory(userId: string, id: string): boolean {
  const db = getSqlite();
  const res = db
    .prepare(`DELETE FROM stories WHERE id = ? AND user_id = ?`)
    .run(id, userId);
  return res.changes > 0;
}

// ---------------------------------------------------------------------------
// Primary Users Store (SQLite — supports Google OAuth + Credentials)
// ---------------------------------------------------------------------------
export interface SqliteUserRow {
  id: string;
  email: string;
  name: string;
  image: string | null;
  provider: string;
  provider_account_id: string | null;
  password_hash: string | null;
  last_login_at: string;
  created_at: string;
  updated_at: string;
}

export function sqliteFindUserByEmail(email: string): SqliteUserRow | null {
  const db = getSqlite();
  const row = db
    .prepare(
      `SELECT id, email, name, image, provider, provider_account_id, password_hash, last_login_at, created_at, updated_at
       FROM users WHERE email = ?`
    )
    .get(email.toLowerCase().trim()) as SqliteUserRow | undefined;
  return row ?? null;
}

export function sqliteCreateUser(input: {
  email: string;
  name: string;
  passwordHash: string;
}): SqliteUserRow {
  const db = getSqlite();
  const id = generateId("usr");
  const now = new Date().toISOString();
  const normalizedEmail = input.email.toLowerCase().trim();
  const cleanName = input.name.trim();
  db.prepare(
    `INSERT INTO users (id, email, name, image, provider, provider_account_id, password_hash, last_login_at, created_at, updated_at)
     VALUES (?, ?, ?, NULL, 'credentials', ?, ?, ?, ?, ?)`
  ).run(id, normalizedEmail, cleanName, id, input.passwordHash, now, now, now);
  return {
    id,
    email: normalizedEmail,
    name: cleanName,
    image: null,
    provider: "credentials",
    provider_account_id: id,
    password_hash: input.passwordHash,
    last_login_at: now,
    created_at: now,
    updated_at: now,
  };
}

export function sqliteUpsertOAuthUser(input: {
  email: string;
  name: string;
  image?: string | null;
  provider: string;
  providerAccountId: string;
}): SqliteUserRow {
  const db = getSqlite();
  const normalizedEmail = input.email.toLowerCase().trim();
  const now = new Date().toISOString();
  const existing = sqliteFindUserByEmail(normalizedEmail);

  if (existing) {
    db.prepare(
      `UPDATE users
       SET name = ?, image = ?, provider = ?, provider_account_id = ?, last_login_at = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      input.name || existing.name,
      input.image ?? existing.image,
      input.provider,
      input.providerAccountId,
      now,
      now,
      existing.id
    );
    return sqliteFindUserByEmail(normalizedEmail)!;
  }

  const id = input.providerAccountId || generateId("usr");
  db.prepare(
    `INSERT INTO users (id, email, name, image, provider, provider_account_id, password_hash, last_login_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`
  ).run(
    id,
    normalizedEmail,
    input.name || normalizedEmail.split("@")[0],
    input.image ?? null,
    input.provider,
    input.providerAccountId,
    now,
    now,
    now
  );
  return sqliteFindUserByEmail(normalizedEmail)!;
}

export function sqliteUpdateLastLogin(email: string) {
  const db = getSqlite();
  const now = new Date().toISOString();
  db.prepare(`UPDATE users SET last_login_at = ?, updated_at = ? WHERE email = ?`).run(
    now,
    now,
    email.toLowerCase().trim()
  );
}
