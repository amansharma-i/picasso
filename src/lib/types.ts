export interface StoryCharacter {
  id: string;
  name: string;
  role: string;
  traits: string;
}

export interface BranchChoice {
  id: string;
  label: string;
  description: string;
  mood: "bold" | "mysterious" | "tender" | "twist" | "clever";
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  parentChapterId: string | null;
  branchLabel: string | null;
  title: string;
  content: string;
  summary: string;
  choices: BranchChoice[];
  wordCount: number;
  createdAt: string;
  provider: string;
  model: string;
}

export type StoryGenre =
  | "Fantasy"
  | "Sci-Fi"
  | "Noir Mystery"
  | "Literary Fiction"
  | "Cyberpunk"
  | "Historical"
  | "Psychological Thriller"
  | "Mythology"
  | "Cozy Adventure"
  | "Speculative Horror";

export type StoryTone =
  | "Cinematic"
  | "Poetic"
  | "Witty"
  | "Atmospheric"
  | "Suspenseful"
  | "Bittersweet"
  | "Whimsical"
  | "Raw & Gritty";

export type StoryPOV =
  | "First Person"
  | "Third Person Limited"
  | "Third Person Omniscient"
  | "Second Person";

export type StoryPacing = "Slow Burn" | "Balanced" | "Fast-Paced";

export type StoryLength = "Short" | "Medium" | "Rich";

export interface StoryWorld {
  setting: string;
  era: string;
  atmosphere: string;
  rulesOrLore: string;
}

export interface StoryConfig {
  premise: string;
  genre: StoryGenre;
  tone: StoryTone;
  voiceStyle: string;
  pov: StoryPOV;
  pacing: StoryPacing;
  length: StoryLength;
  creativity: number; // 0.2 to 1.0
  themes: string[];
  twistSeed: string;
  avoidElements: string;
  characters: StoryCharacter[];
  world: StoryWorld;
}

export interface StoryDocument {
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
  activePath: string[]; // ordered chapter IDs along the active branch
  remixedFromId?: string | null;
  remixedFromTitle?: string | null;
  totalWordCount: number;
  provider: string;
  storageSource: "sqlite" | "sample";
  createdAt: string;
  updatedAt: string;
}

export interface DraftSnapshot {
  id: string;
  userId: string;
  title: string;
  payload: Partial<StoryConfig>;
  updatedAt: string;
}

export interface AnalyticsSummary {
  totals: {
    storiesCreated: number;
    chaptersGenerated: number;
    branchesExplored: number;
    remixesMade: number;
    exportsCompleted: number;
    totalViews: number;
    cacheHits: number;
    draftsSaved: number;
  };
  genreBreakdown: Array<{ genre: string; count: number }>;
  dailyActivity: Array<{ date: string; count: number }>;
  recentEvents: Array<{
    id: number;
    eventType: string;
    storyId: string | null;
    metadata: Record<string, unknown>;
    createdAt: string;
  }>;
  sqliteStats: {
    dbPath: string;
    sizeKb: number;
    walMode: boolean;
    tableCounts: {
      users: number;
      stories: number;
      analytics_events: number;
      draft_snapshots: number;
      prompt_cache: number;
      rate_limits: number;
    };
  };
}

export interface SystemCapabilities {
  sqliteReady: boolean;
  geminiConfigured: boolean;
  googleAuthConfigured: boolean;
  recaptchaConfigured: boolean;
  geminiModel: string;
  storageMode: "sqlite";
}
