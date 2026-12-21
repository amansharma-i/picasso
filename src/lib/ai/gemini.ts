import { GoogleGenAI, Type } from "@google/genai";
import type {
  ContinueChapterInput,
  GeneratedChapterResult,
  GeneratedStoryResult,
  StoryAIProvider,
} from "@/lib/ai/provider";
import type { BranchChoice, StoryConfig } from "@/lib/types";
import { getEnv } from "@/lib/env";

const GENRE_ACCENTS: Record<string, string> = {
  Fantasy: "#F5A623",
  "Sci-Fi": "#38BDF8",
  "Noir Mystery": "#A78BFA",
  "Literary Fiction": "#F472B6",
  Cyberpunk: "#22D3EE",
  Historical: "#D97706",
  "Psychological Thriller": "#EF4444",
  Mythology: "#FBBF24",
  "Cozy Adventure": "#34D399",
  "Speculative Horror": "#9333EA",
};

function targetWordRange(length: StoryConfig["length"]): string {
  if (length === "Short") return "320 to 480 words";
  if (length === "Rich") return "750 to 1050 words";
  return "500 to 700 words";
}

function buildConfigBrief(config: StoryConfig): string {
  const characters =
    config.characters.length > 0
      ? config.characters
          .map((c) => `- ${c.name} (${c.role}): ${c.traits || "complex, distinct voice"}`)
          .join("\n")
      : "- Invent vivid, memorable characters that fit the premise naturally.";

  const worldParts = [
    config.world.setting && `Setting: ${config.world.setting}`,
    config.world.era && `Era: ${config.world.era}`,
    config.world.atmosphere && `Atmosphere: ${config.world.atmosphere}`,
    config.world.rulesOrLore && `Rules / Lore: ${config.world.rulesOrLore}`,
  ].filter(Boolean);

  return [
    `Premise: ${config.premise}`,
    `Genre: ${config.genre}`,
    `Tone: ${config.tone}`,
    `Voice / Prose Style: ${config.voiceStyle || "Evocative, vivid sensory prose"}`,
    `Point of View: ${config.pov}`,
    `Pacing: ${config.pacing}`,
    `Target Chapter Length: ${targetWordRange(config.length)}`,
    config.themes.length ? `Core Themes: ${config.themes.join(", ")}` : "",
    config.twistSeed ? `Twist Seed / Secret Hook: ${config.twistSeed}` : "",
    config.avoidElements ? `Avoid: ${config.avoidElements}` : "",
    `Characters:\n${characters}`,
    worldParts.length ? `World Details:\n${worldParts.join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function normalizeChoices(raw: unknown): BranchChoice[] {
  const allowedMoods = new Set(["bold", "mysterious", "tender", "twist", "clever"]);
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 3).map((item, idx) => {
    const obj = (item ?? {}) as Record<string, unknown>;
    const moodStr = String(obj.mood || "mysterious").toLowerCase();
    return {
      id: `ch_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`,
      label: String(obj.label || `Path ${idx + 1}`).slice(0, 80),
      description: String(obj.description || "Follow this thread into the unknown.").slice(0, 180),
      mood: (allowedMoods.has(moodStr) ? moodStr : "mysterious") as BranchChoice["mood"],
    };
  });
}

function formatGeminiError(err: unknown): Error {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string; code?: number } };
    if (parsed?.error?.message) {
      return new Error(parsed.error.message);
    }
  } catch {
    // Not raw JSON — fall through cleanly
  }
  return new Error(raw || "Gemini story generation failed.");
}

export class GeminiStoryProvider implements StoryAIProvider {
  readonly id = "gemini";
  readonly model: string;
  private client: GoogleGenAI;

  constructor() {
    const { geminiApiKey, geminiModel } = getEnv();
    this.model = geminiModel;
    this.client = new GoogleGenAI({ apiKey: geminiApiKey });
  }

  async generateOpening(config: StoryConfig, titleHint?: string): Promise<GeneratedStoryResult> {
    const systemInstruction = `You are Picasso, a celebrated literary novelist and interactive story architect.
Write deeply immersive, publication-grade prose with sharp imagery, authentic dialogue, emotional resonance, and zero clichés.
Separate paragraphs cleanly with double newlines (\\n\\n). Never include markdown headings inside the chapter content.
End the opening chapter at a compelling dramatic turn and offer exactly 3 distinct branching choices for what happens next.`;

    const prompt = `${buildConfigBrief(config)}
${titleHint ? `\nOptional Title Inspiration: ${titleHint}` : ""}

Create a captivating title, one-sentence poetic tagline, Chapter 1 title, full Chapter 1 prose (${targetWordRange(config.length)}), a crisp 2-sentence summary for continuity, 3 rich branching choices, and 3-5 short lowercase discovery tags.`;

    let response;
    try {
      response = await this.client.models.generateContent({
        model: this.model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: Math.min(1.2, Math.max(0.3, config.creativity * 1.15)),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              tagline: { type: Type.STRING },
              chapterTitle: { type: Type.STRING },
              content: { type: Type.STRING },
              summary: { type: Type.STRING },
              suggestedTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              choices: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    description: { type: Type.STRING },
                    mood: { type: Type.STRING },
                  },
                  required: ["label", "description", "mood"],
                },
              },
            },
            required: ["title", "tagline", "chapterTitle", "content", "summary", "choices", "suggestedTags"],
          },
        },
      });
    } catch (err) {
      throw formatGeminiError(err);
    }

    const text = response.text || "{}";
    const parsed = JSON.parse(text) as Record<string, unknown>;

    return {
      title: String(parsed.title || titleHint || "Untitled Narrative"),
      tagline: String(parsed.tagline || "A bespoke narrative forged in Picasso."),
      chapterTitle: String(parsed.chapterTitle || "Chapter One"),
      content: String(parsed.content || "").trim(),
      summary: String(parsed.summary || "").trim(),
      choices: normalizeChoices(parsed.choices),
      suggestedTags: Array.isArray(parsed.suggestedTags)
        ? parsed.suggestedTags.map((t) => String(t).toLowerCase().trim()).filter(Boolean).slice(0, 6)
        : [config.genre.toLowerCase()],
      coverAccent: GENRE_ACCENTS[config.genre] || "#F5A623",
      provider: this.id,
      model: this.model,
    };
  }

  async continueChapter(input: ContinueChapterInput): Promise<GeneratedChapterResult> {
    const nextNum = input.previousChapters.length + 1;
    const continuity = input.previousChapters
      .map((ch) => `Chapter ${ch.chapterNumber} — "${ch.title}": ${ch.summary}`)
      .join("\n");
    const lastChapter = input.previousChapters[input.previousChapters.length - 1];
    const lastTail = lastChapter ? lastChapter.content.slice(-1400) : "";

    const systemInstruction = `You are Picasso, continuing an interactive literary narrative with seamless continuity of voice, characters, lore, and emotional tension.
Never repeat passages from the previous chapter. Write ${targetWordRange(input.config.length)} with double newlines between paragraphs and no markdown headings.
End on a vivid turning point with exactly 3 distinct branching choices.`;

    const prompt = `Story Title: ${input.storyTitle}
${buildConfigBrief(input.config)}
${input.toneShift ? `\nRequested Tone Shift for This Chapter: ${input.toneShift}` : ""}

Story So Far:
${continuity}

Ending of Previous Chapter:
"""
${lastTail}
"""

Chosen Direction for Chapter ${nextNum}:
${input.chosenDirection}

Write Chapter ${nextNum} honoring this choice completely, weaving subtle foreshadowing and vivid sensory craft.`;

    let response;
    try {
      response = await this.client.models.generateContent({
        model: this.model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: Math.min(1.2, Math.max(0.3, input.config.creativity * 1.15)),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              chapterTitle: { type: Type.STRING },
              content: { type: Type.STRING },
              summary: { type: Type.STRING },
              choices: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    description: { type: Type.STRING },
                    mood: { type: Type.STRING },
                  },
                  required: ["label", "description", "mood"],
                },
              },
            },
            required: ["chapterTitle", "content", "summary", "choices"],
          },
        },
      });
    } catch (err) {
      throw formatGeminiError(err);
    }

    const parsed = JSON.parse(response.text || "{}") as Record<string, unknown>;

    return {
      chapterTitle: String(parsed.chapterTitle || `Chapter ${nextNum}`),
      content: String(parsed.content || "").trim(),
      summary: String(parsed.summary || "").trim(),
      choices: normalizeChoices(parsed.choices),
      provider: this.id,
      model: this.model,
    };
  }
}
