import mongoose, { Schema, type Model } from "mongoose";
import type { StoryChapter, StoryConfig, StoryGenre, StoryTone } from "@/lib/types";

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------
export interface IUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  provider: string;
  providerAccountId?: string | null;
  passwordHash?: string | null;
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    image: { type: String, default: null },
    provider: { type: String, default: "credentials" },
    providerAccountId: { type: String, default: null },
    passwordHash: { type: String, default: null, select: false },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const UserModel: Model<IUser> =
  (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>("User", UserSchema);

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------
export interface IStory {
  id: string;
  slug: string;
  userId: string;
  authorName: string;
  authorImage?: string | null;
  title: string;
  tagline: string;
  genre: StoryGenre;
  tone: StoryTone;
  tags: string[];
  isFavorite: boolean;
  isPublic: boolean;
  coverAccent: string;
  config: StoryConfig;
  chapters: StoryChapter[];
  activePath: string[];
  remixedFromId?: string | null;
  remixedFromTitle?: string | null;
  totalWordCount: number;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
}

const BranchChoiceSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    description: { type: String, required: true },
    mood: {
      type: String,
      enum: ["bold", "mysterious", "tender", "twist", "clever"],
      required: true,
    },
  },
  { _id: false }
);

const ChapterSchema = new Schema(
  {
    id: { type: String, required: true },
    chapterNumber: { type: Number, required: true },
    parentChapterId: { type: String, default: null },
    branchLabel: { type: String, default: null },
    title: { type: String, required: true },
    content: { type: String, required: true },
    summary: { type: String, default: "" },
    choices: { type: [BranchChoiceSchema], default: [] },
    wordCount: { type: Number, default: 0 },
    createdAt: { type: String, required: true },
    provider: { type: String, default: "gemini" },
    model: { type: String, default: "gemini-3.5-flash-lite" },
  },
  { _id: false }
);

const CharacterSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: "Supporting" },
    traits: { type: String, default: "" },
  },
  { _id: false }
);

const StorySchema = new Schema<IStory>(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    authorName: { type: String, required: true },
    authorImage: { type: String, default: null },
    title: { type: String, required: true },
    tagline: { type: String, default: "" },
    genre: { type: String, required: true, index: true },
    tone: { type: String, required: true },
    tags: { type: [String], default: [], index: true },
    isFavorite: { type: Boolean, default: false, index: true },
    isPublic: { type: Boolean, default: false, index: true },
    coverAccent: { type: String, default: "#d99a3e" },
    config: {
      premise: { type: String, required: true },
      genre: { type: String, required: true },
      tone: { type: String, required: true },
      voiceStyle: { type: String, default: "" },
      pov: { type: String, default: "Third Person Limited" },
      pacing: { type: String, default: "Balanced" },
      length: { type: String, default: "Medium" },
      creativity: { type: Number, default: 0.8 },
      themes: { type: [String], default: [] },
      twistSeed: { type: String, default: "" },
      avoidElements: { type: String, default: "" },
      characters: { type: [CharacterSchema], default: [] },
      world: {
        setting: { type: String, default: "" },
        era: { type: String, default: "" },
        atmosphere: { type: String, default: "" },
        rulesOrLore: { type: String, default: "" },
      },
    },
    chapters: { type: [ChapterSchema], default: [] },
    activePath: { type: [String], default: [] },
    remixedFromId: { type: String, default: null },
    remixedFromTitle: { type: String, default: null },
    totalWordCount: { type: Number, default: 0 },
    provider: { type: String, default: "gemini" },
  },
  { timestamps: true }
);

StorySchema.index({ userId: 1, updatedAt: -1 });

export const StoryModel: Model<IStory> =
  (mongoose.models.Story as Model<IStory>) || mongoose.model<IStory>("Story", StorySchema);

// ---------------------------------------------------------------------------
// Draft Snapshots
// ---------------------------------------------------------------------------
export interface IDraftSnapshot {
  id: string;
  userId: string;
  title: string;
  payload: Record<string, unknown>;
  updatedAt: Date;
}

const DraftSnapshotSchema = new Schema<IDraftSnapshot>({
  id: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  payload: { type: Schema.Types.Mixed, default: {} },
  updatedAt: { type: Date, default: Date.now },
});

DraftSnapshotSchema.index({ userId: 1, updatedAt: -1 });

export const DraftSnapshotModel: Model<IDraftSnapshot> =
  (mongoose.models.DraftSnapshot as Model<IDraftSnapshot>) ||
  mongoose.model<IDraftSnapshot>("DraftSnapshot", DraftSnapshotSchema);

// ---------------------------------------------------------------------------
// Analytics Events
// ---------------------------------------------------------------------------
export interface IAnalyticsEvent {
  userId: string;
  eventType: string;
  storyId?: string | null;
  genre?: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>({
  userId: { type: String, required: true, index: true },
  eventType: { type: String, required: true, index: true },
  storyId: { type: String, default: null },
  genre: { type: String, default: null },
  metadata: { type: Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
});

AnalyticsEventSchema.index({ userId: 1, createdAt: -1 });

export const AnalyticsEventModel: Model<IAnalyticsEvent> =
  (mongoose.models.AnalyticsEvent as Model<IAnalyticsEvent>) ||
  mongoose.model<IAnalyticsEvent>("AnalyticsEvent", AnalyticsEventSchema);

// ---------------------------------------------------------------------------
// Prompt Cache (TTL auto-expiry)
// ---------------------------------------------------------------------------
export interface IPromptCache {
  promptHash: string;
  provider: string;
  model: string;
  response: unknown;
  hitCount: number;
  expiresAt: Date;
  createdAt: Date;
}

const PromptCacheSchema = new Schema<IPromptCache>({
  promptHash: { type: String, required: true, unique: true, index: true },
  provider: { type: String, required: true },
  model: { type: String, required: true },
  response: { type: Schema.Types.Mixed, required: true },
  hitCount: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  createdAt: { type: Date, default: Date.now },
});

export const PromptCacheModel: Model<IPromptCache> =
  (mongoose.models.PromptCache as Model<IPromptCache>) ||
  mongoose.model<IPromptCache>("PromptCache", PromptCacheSchema);

// ---------------------------------------------------------------------------
// Google OAuth Captcha Approvals (single-use, TTL auto-expiry)
// ---------------------------------------------------------------------------
export interface IGoogleCaptchaApproval {
  stateHash: string;
  expiresAt: Date;
}

const GoogleCaptchaApprovalSchema = new Schema<IGoogleCaptchaApproval>({
  stateHash: { type: String, required: true, unique: true, index: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export const GoogleCaptchaApprovalModel: Model<IGoogleCaptchaApproval> =
  (mongoose.models.GoogleCaptchaApproval as Model<IGoogleCaptchaApproval>) ||
  mongoose.model<IGoogleCaptchaApproval>("GoogleCaptchaApproval", GoogleCaptchaApprovalSchema);

// ---------------------------------------------------------------------------
// Rate Limits (sliding window, TTL auto-expiry)
// ---------------------------------------------------------------------------
export interface IRateLimit {
  bucketKey: string;
  windowStart: number;
  requestCount: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  bucketKey: { type: String, required: true },
  windowStart: { type: Number, required: true },
  requestCount: { type: Number, default: 1 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

RateLimitSchema.index({ bucketKey: 1, windowStart: 1 }, { unique: true });

export const RateLimitModel: Model<IRateLimit> =
  (mongoose.models.RateLimit as Model<IRateLimit>) ||
  mongoose.model<IRateLimit>("RateLimit", RateLimitSchema);
