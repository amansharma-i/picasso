"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LANDING_FAQS } from "@/lib/seo";
import type { StoryDocument, SystemCapabilities } from "@/lib/types";
import { estimateReadingTime } from "@/lib/utils";

const QUICK_GENRES = [
  "Fantasy",
  "Sci-Fi",
  "Noir Mystery",
  "Cyberpunk",
  "Mythology",
  "Literary Fiction",
];
const QUICK_TONES = ["Cinematic", "Poetic", "Atmospheric", "Suspenseful", "Witty"];

const SEED_PROMPTS: Record<string, string> = {
  Fantasy:
    "A blind glassblower discovers her lanterns trap the final dreams of sleeping dragons.",
  "Sci-Fi":
    "An archival AI aboard a drifting museum ship begins editing humanity's saddest memories.",
  "Noir Mystery":
    "Every mirror in a rainy hotel reflects guests wearing coats from the 1920s, except one.",
  Cyberpunk:
    "A street-level violinist tunes illegal memories out of broken neural implants in Neo-Kyoto.",
  Mythology:
    "The forgotten daughter of a sea god runs a quiet lighthouse on the edge of the modern map.",
  "Literary Fiction":
    "Two estranged siblings inherit a bookstore whose shelves rearrange with the seasons.",
};

const CAPABILITY_INDEX = [
  {
    num: "01",
    title: "Voice and world studio",
    desc: "Set genre, tone, point of view, pacing, character traits, lore rules, and an optional plot twist seed before drafting Chapter 1",
  },
  {
    num: "02",
    title: "Branching chapter tree",
    desc: "Every chapter ends with three plot choices or a custom direction. Switch between alternate branches without losing earlier drafts",
  },
  {
    num: "03",
    title: "Story remix",
    desc: "Fork any narrative into a new genre, tone, point of view, or twist while keeping a link to its original premise",
  },
  {
    num: "04",
    title: "Export and print",
    desc: "Read in distraction-free serif type, copy plain text, download clean Markdown manuscripts, or print directly to PDF",
  },
  {
    num: "05",
    title: "Persistent MongoDB storage",
    desc: "Stories, accounts, draft snapshots, SHA-256 prompt caching, rate limits, and activity logs persist in MongoDB across every deployment",
  },
  {
    num: "06",
    title: "Account protection",
    desc: "Google OAuth with PKCE and state verification plus email/password accounts secured by scrypt hashing and reCAPTCHA v3",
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
    <div className="px-4 sm:px-6">
      {/* Hero */}
      <section className="mx-auto max-w-7xl pt-12 pb-20 sm:pt-20 sm:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-mono text-xs text-[#8a847a]">
              {capabilities.geminiConfigured
                ? `Gemini · ${capabilities.geminiModel}`
                : "Interactive fiction studio"}
            </p>

            <h1 className="mt-4 font-serif text-[2.75rem] leading-[1.04] tracking-[-0.025em] text-[#efe9de] sm:text-[4rem] lg:text-[4.5rem]">
              Write branching stories from your own premise
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#aaa398] sm:text-lg">
              Combine your characters, voice, and world rules with Google Gemini to draft
              multi-chapter fiction, explore alternate endings, and export clean manuscripts.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/studio"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#efe9de] px-5 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 hover:bg-[#e3dacb] active:scale-[0.98]"
              >
                Open studio
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/library"
                className="inline-flex h-11 items-center rounded-lg border border-[rgba(239,233,222,0.12)] bg-[#1c1a18] px-5 text-sm font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[#262421]"
              >
                Browse library
              </Link>
            </div>
          </motion.div>

          {/* Folio quick-spark composer (the hero moment) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[rgba(239,233,222,0.1)] bg-[#1c1a18] p-6"
          >
            <div className="flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] pb-4">
              <span className="font-serif text-xl text-[#efe9de]">Quick draft</span>
              <span className="font-mono text-xs tabular-nums text-[#d99a3e]">Draft 01</span>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <p className="mb-2 text-xs text-[#8a847a]">Genre</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_GENRES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleGenrePick(g)}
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
                <p className="mb-2 text-xs text-[#8a847a]">Tone</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                        tone === t
                          ? "bg-[#efe9de] text-[#161513] font-medium"
                          : "bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="hero-premise"
                  className="mb-2 block text-xs text-[#8a847a]"
                >
                  Premise
                </label>
                <textarea
                  id="hero-premise"
                  rows={3}
                  value={premise}
                  onChange={(e) => setPremise(e.target.value)}
                  className="w-full resize-none rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] p-3 text-sm leading-relaxed text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
                  placeholder="Describe a character, setting, or turning point"
                />
              </div>

              <button
                type="button"
                onClick={launchStudio}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#d99a3e] px-4 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 hover:bg-[#e3aa52] active:scale-[0.985]"
              >
                Continue in studio
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities index (signature ruled numerals) */}
      <section className="mx-auto max-w-7xl border-t border-[rgba(239,233,222,0.08)] py-20">
        <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs text-[#8a847a]">01 · Capabilities</p>
            <h2 className="mt-2 font-serif text-3xl tracking-[-0.015em] text-[#efe9de] sm:text-4xl">
              Built for long-form drafting and branching plots
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#aaa398]">
            Every tool keeps focus on the manuscript, from initial premise to exported Markdown or PDF.
          </p>
        </div>

        <div className="grid gap-x-12 md:grid-cols-2">
          {CAPABILITY_INDEX.map((item) => (
            <div
              key={item.num}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[rgba(239,233,222,0.08)] py-6"
            >
              <span className="font-mono text-xs tabular-nums text-[#d99a3e] pt-1">
                {item.num}
              </span>
              <div>
                <h3 className="text-base font-medium text-[#efe9de]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#aaa398]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured anthology */}
      <section className="mx-auto max-w-7xl border-t border-[rgba(239,233,222,0.08)] py-20">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-[#8a847a]">02 · Anthology</p>
            <h2 className="mt-2 font-serif text-3xl tracking-[-0.015em] text-[#efe9de] sm:text-4xl">
              Sample stories
            </h2>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-sm text-[#d99a3e] transition-colors hover:text-[#e3aa52]"
          >
            Browse library
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {featuredStories.map((story, idx) => (
            <Link
              key={story.id}
              href={`/story/${story.id}`}
              className="group surface-card surface-card-hover flex flex-col justify-between rounded-xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[rgba(239,233,222,0.08)] pb-4">
                  <span className="font-mono text-xs tabular-nums text-[#d99a3e]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#8a847a]">
                    {story.genre} · {estimateReadingTime(story.chapters[0]?.content || "")} min
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-2xl leading-snug text-[#efe9de] transition-colors group-hover:text-[#d99a3e]">
                  {story.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#aaa398]">
                  {story.tagline}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[rgba(239,233,222,0.08)] pt-4 text-xs">
                <span className="text-[#8a847a]">
                  {story.tone} · {story.chapters.length} ch
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#efe9de] transition-colors group-hover:text-[#d99a3e]">
                  Read
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ (mirrors FAQPage JSON-LD) */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl border-t border-[rgba(239,233,222,0.08)] py-20">
        <div className="mb-10">
          <p className="font-mono text-xs text-[#8a847a]">03 · Questions</p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-3xl tracking-[-0.015em] text-[#efe9de] sm:text-4xl"
          >
            Frequently asked questions
          </h2>
        </div>

        <div className="divide-y divide-[rgba(239,233,222,0.08)] border-y border-[rgba(239,233,222,0.08)]">
          {LANDING_FAQS.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-[#efe9de] transition-colors group-hover:text-[#d99a3e]">
                <span>{item.question}</span>
                <span className="shrink-0 font-mono text-sm text-[#8a847a] transition-transform duration-150 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#aaa398]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
