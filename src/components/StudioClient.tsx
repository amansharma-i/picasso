"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookMarked,
  Clock,
  Dice5,
  Feather,
  Globe2,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wand2,
} from "lucide-react";
import { GENRES, LENGTHS, PACINGS, POVS, TONES } from "@/lib/validation";
import type {
  DraftSnapshot,
  StoryCharacter,
  StoryGenre,
  StoryLength,
  StoryPacing,
  StoryPOV,
  StoryTone,
  SystemCapabilities,
} from "@/lib/types";
import { SpotlightCard } from "@/components/SpotlightCard";
import { useToast } from "@/components/Toast";
import { formatRelativeDate, generateId } from "@/lib/utils";

const RANDOM_SPARKS = [
  {
    genre: "Fantasy" as StoryGenre,
    tone: "Poetic" as StoryTone,
    premise:
      "A night watchman at a floating library discovers an unmarked book whose ink rewrites the rain falling over the city below.",
    setting: "A terraced spire suspended by silver chains above cloud-swept fjords",
    era: "Age of Glass Cartography",
    atmosphere: "Warm lantern haze, wet parchment, distant bell towers",
    twist: "The book is actually writing the watchman's own next hour.",
    charName: "Soren Hale",
    charRole: "Night Archivist",
    charTraits: "Gentle voice, insomniac, collects tarnished brass keys",
  },
  {
    genre: "Cyberpunk" as StoryGenre,
    tone: "Suspenseful" as StoryTone,
    premise:
      "An acoustic thief who steals echoes from high-rise penthouses accidentally records a murder scheduled forty-eight hours in the future.",
    setting: "Rain-drenched neon skybridges above submerged metro tunnels",
    era: "Year 2091",
    atmosphere: "Sodium glare, low bass hum, ozone and wet cedar",
    twist: "The victim on the recording hired her to steal the tape.",
    charName: "Vex Lin",
    charRole: "Echo Broker",
    charTraits: "Wry humor, perfect pitch, never trusts silent elevators",
  },
  {
    genre: "Cozy Adventure" as StoryGenre,
    tone: "Whimsical" as StoryTone,
    premise:
      "A retired clockmaker opens a traveling tea caravan that only stops at towns where someone has misplaced a joyful memory.",
    setting: "Winding lantern roads linking misty orchard valleys",
    era: "Timeless Autumn",
    atmosphere: "Cardamom steam, brass kettles, fluttering paper cranes",
    twist: "Every cup served reveals a tiny clue leading back to his first home.",
    charName: "Clara Finch",
    charRole: "Tea Caravan Keeper",
    charTraits: "Warmly mischievous, keeps pocket notebooks full of cloud shapes",
  },
  {
    genre: "Sci-Fi" as StoryGenre,
    tone: "Cinematic" as StoryTone,
    premise:
      "When the sun pauses for eleven seconds during a deep-space eclipse, a lone surveyor finds footprints leading outward from her sealed airlock.",
    setting: "A pale crystalline research outpost orbiting a ringed moon",
    era: "Year 2184",
    atmosphere: "Crisp blue reflection, silent dust, humming solar sails",
    twist: "The footprints match the exact tread of boots she hasn't manufactured yet.",
    charName: "Dr. Nora Reyes",
    charRole: "Orbital Surveyor",
    charTraits: "Steady under pressure, keeps dried rosemary taped inside her helmet",
  },
];

const GENERATION_STAGES = [
  "Weaving world rules & atmosphere...",
  "Shaping character voices & tension...",
  "Composing Chapter One in ink...",
  "Forging three branching destinies...",
];

export function StudioClient({ capabilities }: { capabilities: SystemCapabilities }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  // Studio State
  const [titleHint, setTitleHint] = useState("");
  const [premise, setPremise] = useState(searchParams.get("premise") || "");
  const [genre, setGenre] = useState<StoryGenre>(() => {
    const g = searchParams.get("genre");
    return GENRES.includes(g as StoryGenre) ? (g as StoryGenre) : "Fantasy";
  });
  const [tone, setTone] = useState<StoryTone>(() => {
    const t = searchParams.get("tone");
    return TONES.includes(t as StoryTone) ? (t as StoryTone) : "Poetic";
  });
  const [voiceStyle, setVoiceStyle] = useState("Evocative sensory imagery, sharp dialogue, emotional restraint");
  const [pov, setPov] = useState<StoryPOV>("Third Person Limited");
  const [pacing, setPacing] = useState<StoryPacing>("Balanced");
  const [length, setLength] = useState<StoryLength>("Medium");
  const [creativity, setCreativity] = useState(0.82);
  const [themeInput, setThemeInput] = useState("");
  const [themes, setThemes] = useState<string[]>(["mystery", "wonder"]);
  const [twistSeed, setTwistSeed] = useState("");
  const [avoidElements, setAvoidElements] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [characters, setCharacters] = useState<StoryCharacter[]>([
    {
      id: "char_seed_1",
      name: "Lyra Sen",
      role: "Protagonist",
      traits: "Observant, quietly bold, drawn to forgotten details",
    },
  ]);

  const [setting, setSetting] = useState("");
  const [era, setEra] = useState("");
  const [atmosphere, setAtmosphere] = useState("");
  const [rulesOrLore, setRulesOrLore] = useState("");

  // Active tab inside composer
  const [activeTab, setActiveTab] = useState<"core" | "characters" | "world">("core");

  // Drafts (SQLite)
  const [drafts, setDrafts] = useState<DraftSnapshot[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>(undefined);
  const [savingDraft, setSavingDraft] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);

  // Generation state
  const [generating, setGenerating] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    fetch("/api/drafts")
      .then((res) => (res.ok ? res.json() : { drafts: [] }))
      .then((data) => {
        if (Array.isArray(data.drafts)) {
          setDrafts(data.drafts);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!generating) return;
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % GENERATION_STAGES.length);
    }, 1100);
    return () => clearInterval(timer);
  }, [generating]);

  const applyRandomSpark = () => {
    const pick = RANDOM_SPARKS[Math.floor(Math.random() * RANDOM_SPARKS.length)];
    setGenre(pick.genre);
    setTone(pick.tone);
    setPremise(pick.premise);
    setSetting(pick.setting);
    setEra(pick.era);
    setAtmosphere(pick.atmosphere);
    setTwistSeed(pick.twist);
    setCharacters([
      {
        id: generateId("char"),
        name: pick.charName,
        role: pick.charRole,
        traits: pick.charTraits,
      },
    ]);
    pushToast({
      kind: "info",
      title: "Fresh spark loaded!",
      description: `Switched to a ${pick.tone.toLowerCase()} ${pick.genre.toLowerCase()} premise.`,
    });
  };

  const addCharacter = () => {
    if (characters.length >= 6) return;
    setCharacters((prev) => [
      ...prev,
      { id: generateId("char"), name: "", role: "Ally", traits: "" },
    ]);
  };

  const updateCharacter = (id: string, field: keyof StoryCharacter, value: string) => {
    setCharacters((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const removeCharacter = (id: string) => {
    setCharacters((prev) => prev.filter((c) => c.id !== id));
  };

  const addTheme = () => {
    const cleaned = themeInput.trim().toLowerCase();
    if (!cleaned || themes.includes(cleaned) || themes.length >= 8) return;
    setThemes((prev) => [...prev, cleaned]);
    setThemeInput("");
  };

  const saveDraftSnapshot = async () => {
    setSavingDraft(true);
    try {
      const payload = {
        premise,
        genre,
        tone,
        voiceStyle,
        pov,
        pacing,
        length,
        creativity,
        themes,
        twistSeed,
        avoidElements,
        characters,
        world: { setting, era, atmosphere, rulesOrLore },
      };
      const res = await fetch("/api/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeDraftId,
          title: titleHint.trim() || premise.slice(0, 42) || `${genre} Draft`,
          payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save draft.");
      setActiveDraftId(data.draft.id);
      setDrafts((prev) => [data.draft, ...prev.filter((d) => d.id !== data.draft.id)]);
      pushToast({
        kind: "success",
        title: "Draft saved to SQLite",
        description: "Snapshot stored locally for instant recovery.",
      });
    } catch (err) {
      pushToast({
        kind: "error",
        title: "Could not save draft",
        description: err instanceof Error ? err.message : "Try again.",
      });
    } finally {
      setSavingDraft(false);
    }
  };

  const loadDraft = (draft: DraftSnapshot) => {
    const p = draft.payload;
    if (p.premise !== undefined) setPremise(p.premise);
    if (p.genre) setGenre(p.genre);
    if (p.tone) setTone(p.tone);
    if (p.voiceStyle !== undefined) setVoiceStyle(p.voiceStyle);
    if (p.pov) setPov(p.pov);
    if (p.pacing) setPacing(p.pacing);
    if (p.length) setLength(p.length);
    if (typeof p.creativity === "number") setCreativity(p.creativity);
    if (Array.isArray(p.themes)) setThemes(p.themes);
    if (p.twistSeed !== undefined) setTwistSeed(p.twistSeed);
    if (p.avoidElements !== undefined) setAvoidElements(p.avoidElements);
    if (Array.isArray(p.characters)) setCharacters(p.characters);
    if (p.world) {
      setSetting(p.world.setting || "");
      setEra(p.world.era || "");
      setAtmosphere(p.world.atmosphere || "");
      setRulesOrLore(p.world.rulesOrLore || "");
    }
    setActiveDraftId(draft.id);
    setShowDrafts(false);
    pushToast({ kind: "info", title: "Draft restored", description: draft.title });
  };

  const removeDraft = async (id: string) => {
    const res = await fetch(`/api/drafts?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setDrafts((prev) => prev.filter((d) => d.id !== id));
      if (activeDraftId === id) setActiveDraftId(undefined);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (premise.trim().length < 10) {
      pushToast({
        kind: "error",
        title: "Give Picasso a spark",
        description: "Write at least 10 characters for your story premise.",
      });
      return;
    }

    setStageIdx(0);
    setGenerating(true);
    try {
      const validCharacters = characters.filter((c) => c.name.trim().length > 0);
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleHint: titleHint.trim() || undefined,
          tags: themes,
          isPublic,
          config: {
            premise: premise.trim(),
            genre,
            tone,
            voiceStyle: voiceStyle.trim(),
            pov,
            pacing,
            length,
            creativity,
            themes,
            twistSeed: twistSeed.trim(),
            avoidElements: avoidElements.trim(),
            characters: validCharacters,
            world: {
              setting: setting.trim(),
              era: era.trim(),
              atmosphere: atmosphere.trim(),
              rulesOrLore: rulesOrLore.trim(),
            },
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate story.");
      }

      pushToast({
        kind: "success",
        title: data.cacheHit ? "Served instantly from SQLite cache!" : "Story forged!",
        description: `"${data.story.title}" is ready to read and branch.`,
      });

      router.push(`/story/${data.story.id}?fresh=1`);
    } catch (err) {
      pushToast({
        kind: "error",
        title: "Generation failed",
        description: err instanceof Error ? err.message : "Please try again.",
      });
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
            Narrative Composer
          </p>
          <h1 className="mt-1.5 font-serif text-4xl text-stone-50 sm:text-5xl">
            Story Studio
          </h1>
          <p className="mt-2 max-w-xl text-sm text-stone-400">
            Blend your premise, voice, cast, and world rules. Every chapter emerges with
            three branching paths ready to explore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={applyRandomSpark}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:border-amber-400/35 hover:text-amber-200"
          >
            <Dice5 className="h-4 w-4 text-amber-300" />
            Inspire Me
          </button>
          <button
            type="button"
            onClick={saveDraftSnapshot}
            disabled={savingDraft}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:border-violet-400/35 hover:text-violet-200 disabled:opacity-50"
          >
            {savingDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-violet-300" />}
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => setShowDrafts((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:bg-white/[0.08]"
          >
            <BookMarked className="h-4 w-4 text-stone-300" />
            Drafts ({drafts.length})
          </button>
        </div>
      </div>

      {/* Mode Transparency Pill */}
      {!capabilities.geminiConfigured && (
        <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-violet-400/20 bg-violet-500/[0.08] px-4 py-2.5 text-xs text-violet-100/90">
          <Sparkles className="h-4 w-4 shrink-0 text-violet-300" />
          <span>
            Preview AI Engine active — add <code className="rounded bg-black/30 px-1">GEMINI_API_KEY</code> to <code className="rounded bg-black/30 px-1">.env.local</code> for live Google Gemini story generation.
          </span>
        </div>
      )}

      {/* Collapsible SQLite Drafts Drawer */}
      <AnimatePresence>
        {showDrafts && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <div className="glass-panel rounded-3xl p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-stone-200">
                  Saved Draft Snapshots (SQLite WAL)
                </h2>
                <button
                  type="button"
                  onClick={() => setShowDrafts(false)}
                  className="text-xs text-stone-400 hover:text-stone-200"
                >
                  Close
                </button>
              </div>
              {drafts.length === 0 ? (
                <p className="text-xs text-stone-500">No drafts saved yet. Click &ldquo;Save Draft&rdquo; to snapshot your current setup.</p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {drafts.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => loadDraft(d)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-xs font-semibold text-stone-100">{d.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-stone-500">
                          <Clock className="h-3 w-3" />
                          {formatRelativeDate(d.updatedAt)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDraft(d.id)}
                        className="rounded-lg p-1.5 text-stone-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                        aria-label="Delete draft"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Composer Grid */}
      <form onSubmit={handleGenerate} className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        {/* Left Column: Tabbed Creative Canvas */}
        <div className="space-y-6">
          {/* Tabs */}
          <div className="inline-flex w-full gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 sm:w-auto">
            {[
              { id: "core", label: "Core Spark", icon: Feather },
              { id: "characters", label: `Cast (${characters.length})`, icon: Users },
              { id: "world", label: "World & Lore", icon: Globe2 },
            ].map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id as typeof activeTab)}
                  className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:flex-none ${
                    active ? "text-amber-100" : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studio-tab-bg"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl border border-amber-400/30 bg-amber-400/15"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "core" && (
              <motion.div
                key="tab-core"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <SpotlightCard className="space-y-6 p-6 sm:p-7">
                  <div>
                    <label htmlFor="title-hint" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
                      Working Title (optional)
                    </label>
                    <input
                      id="title-hint"
                      value={titleHint}
                      onChange={(e) => setTitleHint(e.target.value)}
                      placeholder="Leave blank and let Picasso invent an unforgettable title..."
                      className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-4 py-3 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="premise-input" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
                      Story Premise *
                    </label>
                    <textarea
                      id="premise-input"
                      required
                      rows={5}
                      value={premise}
                      onChange={(e) => setPremise(e.target.value)}
                      placeholder="What impossible event, secret, or desire sparks Chapter One?"
                      className="w-full resize-y rounded-2xl border border-white/10 bg-[#08070d]/85 p-4 text-sm leading-relaxed text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                    />
                    <div className="mt-1.5 flex justify-between text-[11px] text-stone-500">
                      <span>Tip: include a sensory detail or contradiction for richer prose.</span>
                      <span>{premise.length}/1200</span>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-stone-400">
                      Genre
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {GENRES.map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGenre(g)}
                          className={`rounded-xl px-3 py-2 text-xs font-medium transition ${
                            genre === g
                              ? "border border-amber-400/45 bg-amber-400/15 text-amber-100 shadow-[0_0_24px_-8px_rgba(245,166,35,0.65)]"
                              : "border border-white/10 bg-white/[0.03] text-stone-400 hover:border-white/25 hover:text-stone-200"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-stone-400">
                      Tone &amp; Mood
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TONES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTone(t)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                            tone === t
                              ? "bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/45"
                              : "bg-white/[0.04] text-stone-400 hover:text-stone-200"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="twist-input" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
                      Secret Twist Seed (optional)
                    </label>
                    <input
                      id="twist-input"
                      value={twistSeed}
                      onChange={(e) => setTwistSeed(e.target.value)}
                      placeholder="e.g., The messenger is actually writing letters to her younger self..."
                      className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-4 py-3 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none"
                    />
                  </div>
                </SpotlightCard>
              </motion.div>
            )}

            {activeTab === "characters" && (
              <motion.div
                key="tab-characters"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <SpotlightCard className="space-y-4 p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-serif text-2xl text-stone-100">Cast &amp; Voices</h2>
                      <p className="text-xs text-stone-400">Add up to 6 characters to anchor dialogue and choices.</p>
                    </div>
                    <button
                      type="button"
                      onClick={addCharacter}
                      disabled={characters.length >= 6}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20 disabled:opacity-40"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>

                  <div className="space-y-3">
                    {characters.map((char, idx) => (
                      <div
                        key={char.id}
                        className="rounded-2xl border border-white/10 bg-[#08070d]/70 p-4"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-300/80">
                            Character {idx + 1}
                          </span>
                          {characters.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCharacter(char.id)}
                              className="rounded-lg p-1 text-stone-500 hover:bg-rose-500/15 hover:text-rose-300"
                              aria-label="Remove character"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            value={char.name}
                            onChange={(e) => updateCharacter(char.id, "name", e.target.value)}
                            placeholder="Character name"
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                          />
                          <input
                            value={char.role}
                            onChange={(e) => updateCharacter(char.id, "role", e.target.value)}
                            placeholder="Role (e.g., Cartographer, Rival)"
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                          />
                        </div>
                        <input
                          value={char.traits}
                          onChange={(e) => updateCharacter(char.id, "traits", e.target.value)}
                          placeholder="Traits, flaws, habits, or voice quirks..."
                          className="mt-3 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            )}

            {activeTab === "world" && (
              <motion.div
                key="tab-world"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <SpotlightCard className="space-y-5 p-6 sm:p-7">
                  <div>
                    <h2 className="font-serif text-2xl text-stone-100">World-Building &amp; Lore</h2>
                    <p className="text-xs text-stone-400">Ground every scene in unforgettable place, light, and rules.</p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-stone-400">Setting</label>
                      <input
                        value={setting}
                        onChange={(e) => setSetting(e.target.value)}
                        placeholder="e.g., A drowned glass observatory"
                        className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-stone-400">Era / Timeline</label>
                      <input
                        value={era}
                        onChange={(e) => setEra(e.target.value)}
                        placeholder="e.g., Autumn 1954 or Year 2180"
                        className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-400">Sensory Atmosphere</label>
                    <input
                      value={atmosphere}
                      onChange={(e) => setAtmosphere(e.target.value)}
                      placeholder="e.g., Rain-soaked neon, warm tallow lamps, cardamom steam..."
                      className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-400">Magic System, Tech Rules, or Lore</label>
                    <textarea
                      rows={3}
                      value={rulesOrLore}
                      onChange={(e) => setRulesOrLore(e.target.value)}
                      placeholder="What rules govern this world—and what price do they demand?"
                      className="w-full resize-none rounded-xl border border-white/10 bg-[#08070d]/85 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-400">Elements to Avoid (optional)</label>
                    <input
                      value={avoidElements}
                      onChange={(e) => setAvoidElements(e.target.value)}
                      placeholder="e.g., love triangles, excessive gore, clichés..."
                      className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                    />
                  </div>
                </SpotlightCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Craft Controls & Generate CTA */}
        <div className="space-y-5">
          <SpotlightCard className="space-y-5 p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl text-stone-100">
              <Wand2 className="h-5 w-5 text-amber-300" />
              Narrative Controls
            </h2>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-400">Prose Voice</label>
              <input
                value={voiceStyle}
                onChange={(e) => setVoiceStyle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 px-3.5 py-2.5 text-xs text-stone-100 focus:border-amber-400/45 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">POV</label>
                <select
                  value={pov}
                  onChange={(e) => setPov(e.target.value as StoryPOV)}
                  className="w-full rounded-xl border border-white/10 bg-[#08070d] px-2.5 py-2 text-xs text-stone-100 focus:border-amber-400/45 focus:outline-none"
                >
                  {POVS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Pacing</label>
                <select
                  value={pacing}
                  onChange={(e) => setPacing(e.target.value as StoryPacing)}
                  className="w-full rounded-xl border border-white/10 bg-[#08070d] px-2.5 py-2 text-xs text-stone-100 focus:border-amber-400/45 focus:outline-none"
                >
                  {PACINGS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Length pills */}
            <div>
              <p className="mb-2 text-xs font-medium text-stone-400">Chapter Length</p>
              <div className="grid grid-cols-3 gap-1.5">
                {LENGTHS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLength(l)}
                    className={`rounded-xl py-2 text-xs font-semibold transition ${
                      length === l
                        ? "border border-amber-400/45 bg-amber-400/15 text-amber-100"
                        : "border border-white/10 bg-white/[0.03] text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Creativity Slider */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-stone-400">Creativity</span>
                <span className="font-mono text-amber-300">{Math.round(creativity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={creativity}
                onChange={(e) => setCreativity(parseFloat(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-amber-400"
              />
              <div className="mt-1 flex justify-between text-[10px] text-stone-500">
                <span>Grounded</span>
                <span>Wild &amp; Inventive</span>
              </div>
            </div>

            {/* Themes / Tags */}
            <div>
              <p className="mb-2 text-xs font-medium text-stone-400">Themes &amp; Tags</p>
              <div className="flex gap-2">
                <input
                  value={themeInput}
                  onChange={(e) => setThemeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTheme();
                    }
                  }}
                  placeholder="Add theme..."
                  className="flex-1 rounded-xl border border-white/10 bg-[#08070d] px-3 py-2 text-xs text-stone-100 focus:border-amber-400/45 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTheme}
                  className="rounded-xl border border-white/10 bg-white/5 px-2.5 text-stone-300 hover:bg-white/10"
                  aria-label="Add theme tag"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {themes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setThemes((prev) => prev.filter((item) => item !== t))}
                    className="inline-flex items-center gap-1 rounded-full border border-violet-400/25 bg-violet-500/10 px-2.5 py-0.5 text-[11px] text-violet-200 hover:bg-rose-500/15 hover:text-rose-200"
                  >
                    #{t}
                    <span className="text-[10px]">×</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Public Toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
              <span className="text-xs text-stone-300">Allow shareable reader link</span>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <button
              type="submit"
              disabled={generating}
              className="animate-shimmer flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-400 to-violet-500 px-5 py-3.5 text-sm font-semibold text-stone-950 shadow-[0_14px_38px_-12px_rgba(245,166,35,0.65)] transition hover:brightness-110 active:scale-[0.985] disabled:opacity-75"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Forging Story...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Chapter One
                </>
              )}
            </button>
          </SpotlightCard>
        </div>
      </form>

      {/* Fullscreen Animated Forging Overlay */}
      <AnimatePresence>
        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-[#060509]/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="glass-panel max-w-md rounded-3xl p-8 text-center shadow-2xl"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/35 bg-amber-400/10">
                <Sparkles className="h-7 w-7 animate-pulse text-amber-300" />
              </div>
              <h3 className="font-serif text-3xl text-stone-50">Picasso is writing</h3>
              <AnimatePresence mode="wait">
                <motion.p
                  key={stageIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mt-2.5 text-sm text-amber-200/85"
                >
                  {GENERATION_STAGES[stageIdx]}
                </motion.p>
              </AnimatePresence>
              <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-violet-400 to-amber-300"
                  initial={{ x: "-60%" }}
                  animate={{ x: "110%" }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
