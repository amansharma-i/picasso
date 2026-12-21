import type { BranchChoice, StoryChapter, StoryConfig } from "@/lib/types";

export interface GeneratedStoryResult {
  title: string;
  tagline: string;
  chapterTitle: string;
  content: string;
  summary: string;
  choices: BranchChoice[];
  suggestedTags: string[];
  coverAccent: string;
  provider: string;
  model: string;
}

export interface GeneratedChapterResult {
  chapterTitle: string;
  content: string;
  summary: string;
  choices: BranchChoice[];
  provider: string;
  model: string;
}

export interface ContinueChapterInput {
  config: StoryConfig;
  storyTitle: string;
  previousChapters: StoryChapter[];
  chosenDirection: string;
  toneShift?: string;
}

export interface StoryAIProvider {
  readonly id: string;
  readonly model: string;
  generateOpening(config: StoryConfig, titleHint?: string): Promise<GeneratedStoryResult>;
  continueChapter(input: ContinueChapterInput): Promise<GeneratedChapterResult>;
}
