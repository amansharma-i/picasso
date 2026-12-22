"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookMarked,
  Clock,
  Dice5,
  Loader2,
  Plus,
  Save,
  Trash2,
  UserPlus,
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
  "Setting world rules and atmosphere",
  "Shaping character voices",
  "Drafting Chapter 1",
  "Preparing three branching paths",
];

const INPUT_CLASS =
  "w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3.5 py-2.5 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none";

export function StudioClient({ capabilities }: { capabilities: SystemCapabilities }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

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
  const [voiceStyle, setVoiceStyle] = useState(
    "Evocative sensory imagery, sharp dialogue, emotional restraint"
  );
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

  const [activeTab, setActiveTab] = useState<"core" | "characters" | "world">("core");

  const [drafts, setDrafts] = useState<DraftSnapshot[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>(undefined);
  const [savingDraft, setSavingDraft] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);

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
      title: "Sample premise loaded",
      description: `${pick.tone} ${pick.genre}`,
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
          title: titleHint.trim() || premise.slice(0, 42) || `${genre} draft`,
          payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save draft");
      setActiveDraftId(data.draft.id);
      setDrafts((prev) => [data.draft, ...prev.filter((d) => d.id !== data.draft.id)]);
      pushToast({
        kind: "success",
        title: "Draft saved",
        description: "Stored locally in SQLite.",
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
        title: "Premise too short",
        description: "Write at least 10 characters to start Chapter 1.",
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
        throw new Error(data.error || "Failed to generate story");
      }

      pushToast({
        kind: "success",
        title: data.cacheHit ? "Loaded from cache" : "Chapter 1 ready",
        description: data.story.title,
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[rgba(239,233,222,0.08)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-[#8a847a]">Composer</p>
          <h1 className="mt-1 font-serif text-4xl tracking-[-0.015em] text-[#efe9de]">
            Story studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyRandomSpark}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#1c1a18] px-3 text-xs font-medium text-[#efe9de] transition-colors hover:bg-[#262421]"
          >
            <Dice5 className="h-4 w-4 text-[#8a847a]" strokeWidth={1.5} />
            Random premise
          </button>
          <button
            type="button"
            onClick={saveDraftSnapshot}
            disabled={savingDraft}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#1c1a18] px-3 text-xs font-medium text-[#efe9de] transition-colors hover:bg-[#262421] disabled:opacity-50"
          >
            {savingDraft ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#8a847a]" strokeWidth={1.5} />
            ) : (
              <Save className="h-4 w-4 text-[#8a847a]" strokeWidth={1.5} />
            )}
            Save draft
          </button>
          <button
            type="button"
            onClick={() => setShowDrafts((v) => !v)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#1c1a18] px-3 text-xs font-medium text-[#efe9de] transition-colors hover:bg-[#262421]"
          >
            <BookMarked className="h-4 w-4 text-[#8a847a]" strokeWidth={1.5} />
            <span className="tabular-nums">Drafts ({drafts.length})</span>
          </button>
        </div>
      </div>

      {!capabilities.geminiConfigured && (
        <p className="mb-6 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#1c1a18] px-4 py-2.5 text-xs text-[#aaa398]">
          Preview AI engine active. Add{" "}
          <code className="rounded bg-[#262421] px-1 font-mono text-[#efe9de]">
            GEMINI_API_KEY
          </code>{" "}
          to{" "}
          <code className="rounded bg-[#262421] px-1 font-mono text-[#efe9de]">
            .env.local
          </code>{" "}
          for live Gemini generation.
        </p>
      )}

      {/* Collapsible drafts panel */}
      <AnimatePresence>
        {showDrafts && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card mb-6 rounded-xl p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium text-[#efe9de]">Saved drafts</h2>
              <button
                type="button"
                onClick={() => setShowDrafts(false)}
                className="text-xs text-[#8a847a] hover:text-[#efe9de]"
              >
                Close
              </button>
            </div>
            {drafts.length === 0 ? (
              <p className="text-xs text-[#8a847a]">
                No drafts saved yet. Use Save draft to store a snapshot locally.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[rgba(239,233,222,0.08)] bg-[#161513] px-3 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => loadDraft(d)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-medium text-[#efe9de]">{d.title}</p>
                      <p className="mt-1 flex items-center gap-1 font-mono text-[11px] tabular-nums text-[#8a847a]">
                        <Clock className="h-3 w-3" strokeWidth={1.5} />
                        {formatRelativeDate(d.updatedAt)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDraft(d.id)}
                      className="rounded-md p-1.5 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#e5484d]"
                      aria-label="Delete draft"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main grid */}
      <form onSubmit={handleGenerate} className="grid gap-6 lg:grid-cols-[1.45fr_0.55fr]">
        <div className="space-y-4">
          {/* Tabs */}
          <div className="inline-flex w-full gap-1 rounded-lg border border-[rgba(239,233,222,0.08)] bg-[#12110f] p-1 sm:w-auto">
            {[
              { id: "core", label: "01 Premise" },
              { id: "characters", label: `02 Cast (${characters.length})` },
              { id: "world", label: "03 World" },
            ].map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id as typeof activeTab)}
                  className={`flex-1 rounded-md px-3.5 py-1.5 text-xs font-medium tabular-nums transition-colors sm:flex-none ${
                    active
                      ? "bg-[#262421] text-[#efe9de]"
                      : "text-[#8a847a] hover:text-[#efe9de]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "core" && (
              <motion.div
                key="tab-core"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="surface-card space-y-6 rounded-xl p-6"
              >
                <div>
                  <label htmlFor="title-hint" className="mb-1.5 block text-xs text-[#aaa398]">
                    Working title (optional)
                  </label>
                  <input
                    id="title-hint"
                    value={titleHint}
                    onChange={(e) => setTitleHint(e.target.value)}
                    placeholder="Leave blank to generate a title"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="premise-input" className="mb-1.5 block text-xs text-[#aaa398]">
                    Premise
                  </label>
                  <textarea
                    id="premise-input"
                    required
                    rows={5}
                    value={premise}
                    onChange={(e) => setPremise(e.target.value)}
                    placeholder="Describe the situation, conflict, or secret that opens Chapter 1"
                    className={`${INPUT_CLASS} resize-y leading-relaxed`}
                  />
                  <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-[#8a847a]">
                    <span>Minimum 10 characters</span>
                    <span>{premise.length} / 1200</span>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs text-[#aaa398]">Genre</p>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRES.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGenre(g)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                          genre === g
                            ? "border-[#d99a3e] bg-[rgba(217,154,62,0.12)] text-[#efe9de]"
                            : "border-[rgba(239,233,222,0.08)] bg-[#262421] text-[#aaa398] hover:border-[rgba(239,233,222,0.16)] hover:text-[#efe9de]"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs text-[#aaa398]">Tone</p>
                  <div className="flex flex-wrap gap-1.5">
                    {TONES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTone(t)}
                        className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                          tone === t
                            ? "bg-[#efe9de] font-medium text-[#161513]"
                            : "bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="twist-input" className="mb-1.5 block text-xs text-[#aaa398]">
                    Plot twist seed (optional)
                  </label>
                  <input
                    id="twist-input"
                    value={twistSeed}
                    onChange={(e) => setTwistSeed(e.target.value)}
                    placeholder="Hidden reveal or contradiction to weave into the arc"
                    className={INPUT_CLASS}
                  />
                </div>
              </motion.div>
            )}

            {activeTab === "characters" && (
              <motion.div
                key="tab-characters"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="surface-card space-y-5 rounded-xl p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-medium text-[#efe9de]">Cast</h2>
                    <p className="mt-0.5 text-xs text-[#8a847a]">
                      Add up to 6 characters to shape dialogue and choices
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addCharacter}
                    disabled={characters.length >= 6}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(239,233,222,0.12)] bg-[#262421] px-3 text-xs font-medium text-[#efe9de] transition-colors hover:bg-[#2f2c28] disabled:opacity-40"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#8a847a]" strokeWidth={1.5} />
                    Add
                  </button>
                </div>

                <div className="space-y-3">
                  {characters.map((char, idx) => (
                    <div
                      key={char.id}
                      className="rounded-lg border border-[rgba(239,233,222,0.08)] bg-[#161513] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-xs tabular-nums text-[#d99a3e]">
                          Character {String(idx + 1).padStart(2, "0")}
                        </span>
                        {characters.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeCharacter(char.id)}
                            className="rounded-md p-1 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#e5484d]"
                            aria-label="Remove character"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          value={char.name}
                          onChange={(e) => updateCharacter(char.id, "name", e.target.value)}
                          placeholder="Name"
                          className={INPUT_CLASS}
                        />
                        <input
                          value={char.role}
                          onChange={(e) => updateCharacter(char.id, "role", e.target.value)}
                          placeholder="Role"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <input
                        value={char.traits}
                        onChange={(e) => updateCharacter(char.id, "traits", e.target.value)}
                        placeholder="Traits, habits, or voice notes"
                        className={`${INPUT_CLASS} mt-3`}
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "world" && (
              <motion.div
                key="tab-world"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="surface-card space-y-5 rounded-xl p-6"
              >
                <div>
                  <h2 className="text-base font-medium text-[#efe9de]">World and lore</h2>
                  <p className="mt-0.5 text-xs text-[#8a847a]">
                    Set place, era, atmosphere, and rules
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-[#aaa398]">Setting</label>
                    <input
                      value={setting}
                      onChange={(e) => setSetting(e.target.value)}
                      placeholder="A tidal cliff observatory"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#aaa398]">Era</label>
                    <input
                      value={era}
                      onChange={(e) => setEra(e.target.value)}
                      placeholder="Autumn 1954"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#aaa398]">Atmosphere</label>
                  <input
                    value={atmosphere}
                    onChange={(e) => setAtmosphere(e.target.value)}
                    placeholder="Salt spray, warm tallow lamps, wet stone"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#aaa398]">Rules or lore</label>
                  <textarea
                    rows={3}
                    value={rulesOrLore}
                    onChange={(e) => setRulesOrLore(e.target.value)}
                    placeholder="Magic systems, technology limits, or social rules"
                    className={`${INPUT_CLASS} resize-none`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#aaa398]">
                    Avoid (optional)
                  </label>
                  <input
                    value={avoidElements}
                    onChange={(e) => setAvoidElements(e.target.value)}
                    placeholder="Tropes or topics to exclude"
                    className={INPUT_CLASS}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right rail: craft controls */}
        <aside className="surface-card h-fit space-y-5 rounded-xl p-6">
          <h2 className="border-b border-[rgba(239,233,222,0.08)] pb-3 text-sm font-medium text-[#efe9de]">
            Parameters
          </h2>

          <div>
            <label className="mb-1.5 block text-xs text-[#aaa398]">Prose voice</label>
            <input
              value={voiceStyle}
              onChange={(e) => setVoiceStyle(e.target.value)}
              className="w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3 py-2 text-xs text-[#efe9de] focus:border-[#d99a3e] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs text-[#aaa398]">Point of view</label>
              <select
                value={pov}
                onChange={(e) => setPov(e.target.value as StoryPOV)}
                className="w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-2.5 py-2 text-xs text-[#efe9de] focus:border-[#d99a3e] focus:outline-none"
              >
                {POVS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-[#aaa398]">Pacing</label>
              <select
                value={pacing}
                onChange={(e) => setPacing(e.target.value as StoryPacing)}
                className="w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-2.5 py-2 text-xs text-[#efe9de] focus:border-[#d99a3e] focus:outline-none"
              >
                {PACINGS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-[#aaa398]">Chapter length</p>
            <div className="grid grid-cols-3 gap-1.5">
              {LENGTHS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLength(l)}
                  className={`rounded-md border py-1.5 text-xs font-medium transition-colors ${
                    length === l
                      ? "border-[#d99a3e] bg-[rgba(217,154,62,0.12)] text-[#efe9de]"
                      : "border-[rgba(239,233,222,0.08)] bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-[#aaa398]">Variation</span>
              <span className="font-mono tabular-nums text-[#d99a3e]">
                {Math.round(creativity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={creativity}
              onChange={(e) => setCreativity(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-sm bg-[#262421] accent-[#d99a3e]"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#8a847a]">
              <span>Grounded</span>
              <span>Inventive</span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-[#aaa398]">Tags</p>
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
                placeholder="Add tag"
                className="flex-1 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3 py-1.5 text-xs text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
              />
              <button
                type="button"
                onClick={addTheme}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#262421] text-[#aaa398] transition-colors hover:text-[#efe9de]"
                aria-label="Add tag"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            {themes.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {themes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setThemes((prev) => prev.filter((item) => item !== t))}
                    className="inline-flex items-center gap-1 rounded-md border border-[rgba(239,233,222,0.08)] bg-[#262421] px-2 py-0.5 font-mono text-[11px] text-[#aaa398] transition-colors hover:text-[#efe9de]"
                  >
                    {t}
                    <span className="text-[#8a847a]">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center justify-between border-t border-[rgba(239,233,222,0.08)] pt-4">
            <span className="text-xs text-[#aaa398]">Public reader link</span>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 accent-[#d99a3e]"
            />
          </label>

          <button
            type="submit"
            disabled={generating}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#d99a3e] px-4 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 hover:bg-[#e3aa52] active:scale-[0.985] disabled:opacity-60"
          >
            {generating && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />}
            {generating ? "Drafting Chapter 1" : "Generate Chapter 1"}
          </button>
        </aside>
      </form>

      {/* Quiet drafting overlay */}
      <AnimatePresence>
        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/70 p-4"
          >
            <div className="surface-card w-full max-w-sm rounded-2xl p-8 text-center">
              <p className="font-mono text-xs tabular-nums text-[#d99a3e]">
                {String(stageIdx + 1).padStart(2, "0")} / 04
              </p>
              <h3 className="mt-2 font-serif text-3xl text-[#efe9de]">Drafting</h3>
              <p className="mt-2 text-sm text-[#aaa398]">{GENERATION_STAGES[stageIdx]}</p>
              <div className="mt-6 h-1 w-full overflow-hidden rounded-sm bg-[#262421]">
                <div className="ink-progress-bar h-full w-1/3 rounded-sm bg-[#d99a3e]" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
