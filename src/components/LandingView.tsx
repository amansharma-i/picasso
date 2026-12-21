"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Database,
  Download,
  Feather,
  GitBranch,
  HardDrive,
  Shuffle,
  Sparkles,
  Wand2,
} from "lucide-react";
import { SpotlightCard } from "@/components/SpotlightCard";
import { LANDING_FAQS } from "@/lib/seo";
import type { StoryDocument, SystemCapabilities } from "@/lib/types";
import { estimateReadingTime } from "@/lib/utils";

const QUICK_GENRES = ["Fantasy", "Sci-Fi", "Noir Mystery", "Cyberpunk", "Mythology", "Literary Fiction"];
const QUICK_TONES = ["Cinematic", "Poetic", "Atmospheric", "Suspenseful", "Witty"];

const SEED_PROMPTS: Record<string, string> = {
  Fantasy: "A blind glassblower discovers her lanterns trap the final dreams of sleeping dragons.",
  "Sci-Fi": "An archival AI aboard a drifting museum ship begins editing humanity's saddest memories.",
  "Noir Mystery": "Every mirror in a rainy hotel reflects guests wearing coats from the 1920s—except one.",
  Cyberpunk: "A street-level violinist tunes illegal memories out of broken neural implants in Neo-Kyoto.",
  Mythology: "The forgotten daughter of a sea god runs a quiet lighthouse on the edge of the modern map.",
  "Literary Fiction": "Two estranged siblings inherit a bookstore whose shelves rearrange with the seasons.",
};

const FEATURES = [
  {
    icon: Wand2,
    title: "Voice & World Studio",
    desc: "Sculpt genre, tone, POV, pacing, character traits, lore rules, and secret plot-twist seeds with effortless precision.",
    glow: "rgba(245, 166, 35, 0.16)",
  },
  {
    icon: GitBranch,
    title: "Interactive Branching",
    desc: "Every chapter ends with three tailored narrative choices—or write your own custom plot direction to fork the story tree.",
    glow: "rgba(139, 92, 246, 0.18)",
  },
  {
    icon: Shuffle,
    title: "One-Click Remix",
    desc: "Reimagine any story as a noir mystery, mythic poem, or sci-fi thriller while preserving its soul and lineage.",
    glow: "rgba(56, 189, 248, 0.15)",
  },
  {
    icon: Download,
    title: "Export & Print PDF",
    desc: "Read in distraction-free editorial typography, download clean Markdown manuscripts, or print crisp book-ready PDFs.",
    glow: "rgba(244, 114, 182, 0.14)",
  },
  {
    icon: Database,
    title: "SQLite Story Vault",
    desc: "Fast, zero-config WAL-mode SQLite stores all users, stories, multi-chapter branch trees, tags, and favorites reliably.",
    glow: "rgba(52, 211, 153, 0.14)",
  },
  {
    icon: HardDrive,
    title: "Drafts, Cache & Analytics",
    desc: "Built-in SQLite tables power instant draft snapshots, SHA-256 prompt caching, rate limits, and live studio insights.",
    glow: "rgba(251, 191, 36, 0.14)",
  },
];

export function LandingView({
  featuredStories,
  capabilities,
}: {
  featuredStories: StoryDocument[];
  capabilities: SystemCapabilities;
}) {
  const router = useRouter();
  const [genre, setGenre] = useState("Fantasy");
  const [tone, setTone] = useState("Poetic");
  const [premise, setPremise] = useState(SEED_PROMPTS.Fantasy);

  const handleGenrePick = (nextGenre: string) => {
    setGenre(nextGenre);
    if (SEED_PROMPTS[nextGenre]) {
      setPremise(SEED_PROMPTS[nextGenre]);
    }
  };

  const launchStudio = () => {
    const params = new URLSearchParams({
      genre,
      tone,
      premise: premise.trim(),
    });
    router.push(`/studio?${params.toString()}`);
  };

  return (
    <div className="px-4 pb-10 sm:px-6">
      {/* HERO */}
      <section className="relative mx-auto max-w-7xl pt-12 pb-20 sm:pt-20 sm:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1.5 text-xs font-medium text-amber-200"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {capabilities.geminiConfigured
                  ? `Powered by Google Gemini · ${capabilities.geminiModel}`
                  : "Interactive Narrative Studio · Gemini Ready"}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-[3.1rem] leading-[1.03] tracking-tight text-stone-50 sm:text-6xl lg:text-[4.8rem]"
            >
              Paint worlds with{" "}
              <span className="italic text-gradient-gold">words, choices,</span>{" "}
              and living ink.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-stone-300 sm:text-lg"
            >
              Combine your characters, voice, lore, and wild twists with AI to generate
              unforgettable multi-chapter stories—complete with branching paths, one-click
              remixes, and instant manuscript export.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="/studio"
                className="animate-shimmer group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-400 to-orange-400 px-6 py-3.5 text-sm font-semibold text-stone-950 shadow-[0_14px_38px_-12px_rgba(245,166,35,0.75)] transition hover:brightness-110 active:scale-[0.98]"
              >
                <Feather className="h-4 w-4" />
                Open the Story Studio
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/library"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-stone-100 backdrop-blur-md transition hover:border-amber-400/35 hover:bg-white/[0.08]"
              >
                <BookOpen className="h-4 w-4 text-amber-300" />
                Explore Library
              </Link>
            </motion.div>

            {/* Quick telemetry strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.42, duration: 0.7 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-400"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse-glow" />
                Zero-Config SQLite WAL Database
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse-glow" />
                Google Auth Ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-glow" />
                Markdown &amp; PDF Export
              </span>
            </motion.div>
          </div>

          {/* Right Interactive Story Seed Composer */}
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <SpotlightCard className="p-6 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.95)] sm:p-7">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                    <Compass className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300/90">
                      Quick Spark
                    </p>
                    <p className="text-[11px] text-stone-400">Preview your narrative direction</p>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-stone-400">
                  Live Canvas
                </span>
              </div>

              {/* Genres */}
              <div className="mb-4">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-stone-400">
                  Genre
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_GENRES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleGenrePick(g)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                        genre === g
                          ? "border border-amber-400/45 bg-amber-400/15 text-amber-100 shadow-[0_0_20px_-6px_rgba(245,166,35,0.65)]"
                          : "border border-white/10 bg-white/[0.03] text-stone-400 hover:border-white/20 hover:text-stone-200"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tones */}
              <div className="mb-4">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-stone-400">
                  Tone
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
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

              {/* Premise */}
              <div className="mb-5">
                <label
                  htmlFor="hero-premise"
                  className="mb-2 block text-[11px] font-medium uppercase tracking-wider text-stone-400"
                >
                  Your Story Seed
                </label>
                <textarea
                  id="hero-premise"
                  rows={3}
                  value={premise}
                  onChange={(e) => setPremise(e.target.value)}
                  className="w-full resize-none rounded-2xl border border-white/10 bg-[#08070d]/85 p-3.5 text-sm leading-relaxed text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                  placeholder="Describe a character, secret, or impossible world..."
                />
              </div>

              <button
                type="button"
                onClick={launchStudio}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-violet-500 px-5 py-3 text-sm font-semibold text-stone-950 shadow-lg transition hover:brightness-110 active:scale-[0.985]"
              >
                <Sparkles className="h-4 w-4" />
                Craft This Story in Studio
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* FEATURE BENTO */}
      <section className="mx-auto max-w-7xl py-16">
        <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
              Built for Craft
            </p>
            <h2 className="mt-2 font-serif text-3xl text-stone-50 sm:text-5xl">
              Everything a modern story studio needs
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-400">
            Production-ready architecture uniting creative freedom with responsive animations,
            fast SQLite storage, and clean TypeScript reliability.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc, glow }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            >
              <SpotlightCard glowColor={glow} className="h-full p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-amber-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-2xl text-stone-100">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">{desc}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED ANTHOLOGY */}
      <section className="mx-auto max-w-7xl py-16">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/90">
              Read &amp; Remix
            </p>
            <h2 className="mt-2 font-serif text-3xl text-stone-50 sm:text-5xl">
              Featured Anthology
            </h2>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300 transition hover:text-amber-200"
          >
            Browse full library
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {featuredStories.map((story, idx) => (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
            >
              <Link href={`/story/${story.id}`} className="block h-full">
                <SpotlightCard
                  glowColor={`${story.coverAccent}26`}
                  className="group flex h-full flex-col justify-between p-6 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${story.coverAccent}20`,
                          color: story.coverAccent,
                        }}
                      >
                        {story.genre}
                      </span>
                      <span className="font-mono text-[11px] text-stone-500">
                        {story.chapters.length} ch · {estimateReadingTime(story.chapters[0]?.content || "")}m read
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl leading-snug text-stone-50 transition group-hover:text-amber-200">
                      {story.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-400">
                      {story.tagline}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
                    <span className="text-xs text-stone-400">{story.tone} · {story.config.pov}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 transition group-hover:translate-x-0.5">
                      Read
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS (mirrors FAQPage JSON-LD) */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl py-16">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
            Questions
          </p>
          <h2 id="faq-heading" className="mt-2 font-serif text-3xl text-stone-50 sm:text-5xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {LANDING_FAQS.map((item) => (
            <details
              key={item.question}
              className="group glass-panel rounded-2xl px-6 py-4 transition open:border-amber-400/25"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl text-stone-100 transition group-hover:text-amber-200">
                <span>{item.question}</span>
                <span className="shrink-0 font-mono text-base text-amber-300 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-400">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
