import { getEnv } from "@/lib/env";
import { GeminiStoryProvider } from "@/lib/ai/gemini";
import { DemoPreviewStoryProvider } from "@/lib/ai/demo-generator";
import type {
  ContinueChapterInput,
  GeneratedChapterResult,
  GeneratedStoryResult,
  StoryAIProvider,
} from "@/lib/ai/provider";
import type { StoryConfig } from "@/lib/types";
import {
  getCachedPromptResponse,
  hashPromptPayload,
  logAnalyticsEvent,
  setCachedPromptResponse,
} from "@/lib/db/store";

export function getStoryAIProvider(): StoryAIProvider {
  if (getEnv().hasGemini) {
    return new GeminiStoryProvider();
  }
  return new DemoPreviewStoryProvider();
}

export async function generateStoryWithCache(
  userId: string,
  config: StoryConfig,
  titleHint?: string
): Promise<{ result: GeneratedStoryResult; cacheHit: boolean }> {
  const provider = getStoryAIProvider();
  // Scope openings to the requester and leave legacy shared keys unreachable.
  const promptHash = hashPromptPayload({
    op: "opening",
    userId,
    provider: provider.id,
    model: provider.model,
    config,
    titleHint: titleHint || "",
  });

  const cached = await getCachedPromptResponse<GeneratedStoryResult>(promptHash);
  if (cached) {
    await logAnalyticsEvent(userId, "cache_hit", {
      genre: config.genre,
      metadata: { op: "opening", provider: cached.provider },
    });
    return {
      result: {
        ...cached.data,
        provider: `${cached.provider} (cached)`,
      },
      cacheHit: true,
    };
  }

  const result = await provider.generateOpening(config, titleHint);
  await setCachedPromptResponse(promptHash, result.provider, result.model, result, 120);
  return { result, cacheHit: false };
}

export async function continueChapterWithAI(
  input: ContinueChapterInput
): Promise<GeneratedChapterResult> {
  const provider = getStoryAIProvider();
  return provider.continueChapter(input);
}
