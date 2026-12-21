import type {
  ContinueChapterInput,
  GeneratedChapterResult,
  GeneratedStoryResult,
  StoryAIProvider,
} from "@/lib/ai/provider";
import type { BranchChoice, StoryConfig } from "@/lib/types";

const ACCENTS: Record<string, string> = {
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

function makeChoices(lead: string): BranchChoice[] {
  return [
    {
      id: `demo_c1_${Math.random().toString(36).slice(2, 6)}`,
      label: `Confront the truth behind ${lead}`,
      description: "Step directly into the lantern light and demand answers before the moment vanishes.",
      mood: "bold",
    },
    {
      id: `demo_c2_${Math.random().toString(36).slice(2, 6)}`,
      label: "Follow the hidden ink trail",
      description: "Slip behind the curtain quietly and trace who else left their mark here.",
      mood: "mysterious",
    },
    {
      id: `demo_c3_${Math.random().toString(36).slice(2, 6)}`,
      label: "Make an unexpected bargain",
      description: "Trade a secret of your own to bend the rules of this world in your favor.",
      mood: "twist",
    },
  ];
}

function buildTitleFromPremise(premise: string, genre: string): string {
  const words = premise
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 3)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
  if (words.length >= 2) return `The ${words[0]} of ${words[1]}`;
  return `Echoes of a ${genre} Horizon`;
}

/**
 * Clearly labeled Preview Engine used only when GEMINI_API_KEY is not configured.
 * Lets users experience the full Picasso studio, branching, SQLite analytics, remixing,
 * and export workflows immediately before adding their live Gemini API key.
 */
export class DemoPreviewStoryProvider implements StoryAIProvider {
  readonly id = "preview-engine";
  readonly model = "local-preview (add GEMINI_API_KEY for live Gemini AI)";

  async generateOpening(config: StoryConfig, titleHint?: string): Promise<GeneratedStoryResult> {
    // Subtle realistic latency so the ink generation choreography shines
    await new Promise((r) => setTimeout(r, 900));

    const lead = config.characters[0]?.name || "Aria Voss";
    const ally = config.characters[1]?.name || "Kael";
    const setting = config.world.setting || "the lantern-lit glass district above the tide";
    const era = config.world.era || "an age of quiet wonder";
    const atmosphere = config.world.atmosphere || "amber mist and hushed footsteps";
    const title = titleHint?.trim() || buildTitleFromPremise(config.premise, config.genre);

    const paragraphs = [
      `Rain threaded thin ribbons of gold across ${setting}, where ${era} lingered like half-remembered music in the stonework. ${lead} stood beneath the vaulted arch, listening to the city breathe through ${atmosphere}. Every instinct whispered to turn back, yet the promise buried in this moment refused to dissolve: ${config.premise.trim()}.`,
      `In the hush between bells, a small detail betrayed that someone had arrived first. A brass token rested warm against the cold marble—engraved with a symbol only ${ally} was supposed to know. Beyond the arched doorway, shadows shifted as though the walls themselves were rearranging the rules${config.world.rulesOrLore ? `—reminders that ${config.world.rulesOrLore.toLowerCase()}` : ""}.`,
      `Rendered in a ${config.tone.toLowerCase()} ${config.genre.toLowerCase()} cadence (${config.pov}), ${lead} tucked the clue beneath a folded sleeve and stepped forward. The air smelled of ozone, cedar smoke, and unwritten chapters. If ${config.twistSeed ? config.twistSeed.toLowerCase() : "this night held a secret designed specifically to break the pattern"}, then waiting in the dark was no longer an option.`,
      `Somewhere above the rooftops, a clock struck thirteen—soft, deliberate, unmistakable. A figure emerged at the far end of the gallery, holding a folded parchment bearing ${lead}'s name in wet, shimmering ink. Before a single word could be spoken, the lights dimmed to a single pulsing ember.`,
    ];

    return {
      title,
      tagline: `A ${config.tone.toLowerCase()} ${config.genre.toLowerCase()} tale set in ${setting}.`,
      chapterTitle: "The Thirteenth Bell",
      content: paragraphs.join("\n\n"),
      summary: `${lead} arrives in ${setting} drawn by "${config.premise.slice(0, 120)}" and discovers a warm brass token linked to ${ally} just as a mysterious figure appears beneath a thirteenth bell.`,
      choices: makeChoices("the brass token"),
      suggestedTags: [
        config.genre.toLowerCase().replace(/\s+/g, "-"),
        config.tone.toLowerCase().replace(/\s+/g, "-"),
        ...(config.themes.slice(0, 2).map((t) => t.toLowerCase()) || []),
      ].slice(0, 5),
      coverAccent: ACCENTS[config.genre] || "#F5A623",
      provider: this.id,
      model: this.model,
    };
  }

  async continueChapter(input: ContinueChapterInput): Promise<GeneratedChapterResult> {
    await new Promise((r) => setTimeout(r, 850));

    const nextNum = input.previousChapters.length + 1;
    const lead = input.config.characters[0]?.name || "Aria Voss";
    const setting = input.config.world.setting || "the upper observatory";
    const tone = input.toneShift || input.config.tone;

    const paragraphs = [
      `Choosing to ${input.chosenDirection.toLowerCase().replace(/\.$/, "")} changed the temperature of the entire room. The parchment hissed faintly against the drafts of ${setting}, its ink rearranging into a narrow map that pulsed with ${tone.toLowerCase()} urgency.`,
      `${lead} moved with careful precision, realizing that every earlier memory had been tilted half a degree off center. What looked like a simple errand was now a lever capable of shifting the balance between those who kept secrets and those who paid for them. Across the courtyard, lanterns winked out one by one, leaving only a sliver of violet horizon.`,
      `A soft voice broke the stillness—close enough to feel the breath behind the words. "You weren't meant to choose that path," the stranger murmured, sliding a small obsidian key across the stone. "Now the story knows your name, too."`,
      `With chapter ${nextNum} trembling on the edge of a larger reckoning, three impossible doors clicked unlatched along the curved wall behind them. Each carried the scent of a different future.`,
    ];

    return {
      chapterTitle:
        nextNum === 2
          ? "Ink on Shifting Stone"
          : nextNum === 3
            ? "The Obsidian Key"
            : `Turning Point ${nextNum}`,
      content: paragraphs.join("\n\n"),
      summary: `In Chapter ${nextNum}, ${lead} pursues "${input.chosenDirection.slice(0, 100)}" and receives an obsidian key as three new doors open onto diverging futures.`,
      choices: makeChoices("the obsidian key"),
      provider: this.id,
      model: this.model,
    };
  }
}
