"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  GitBranch,
  Heart,
  Loader2,
  Printer,
  Send,
  Shuffle,
  Sparkles,
  Type,
} from "lucide-react";
import { TONES } from "@/lib/validation";
import type { BranchChoice, StoryChapter, StoryDocument, StoryTone } from "@/lib/types";
import { InkReveal } from "@/components/InkReveal";
import { SpotlightCard } from "@/components/SpotlightCard";
import { RemixModal } from "@/components/RemixModal";
import { useToast } from "@/components/Toast";
import { estimateReadingTime } from "@/lib/utils";

const MOOD_STYLES: Record<BranchChoice["mood"], string> = {
  bold: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  mysterious: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  tender: "border-pink-400/30 bg-pink-400/10 text-pink-200",
  twist: "border-rose-400/30 bg-rose-400/10 text-rose-200",
  clever: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
};

export function ReaderClient({ initialStory }: { initialStory: StoryDocument }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const [story, setStory] = useState<StoryDocument>(initialStory);
  const [freshChapterId, setFreshChapterId] = useState<string | null>(
    searchParams.get("fresh") === "1"
      ? initialStory.chapters[initialStory.chapters.length - 1]?.id || null
      : null
  );
  const [fontScale, setFontScale] = useState<"normal" | "large">("normal");
  const [showTree, setShowTree] = useState(false);
  const [remixOpen, setRemixOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Branching composer state
  const [customDirection, setCustomDirection] = useState("");
  const [toneShift, setToneShift] = useState<StoryTone | "">("");
  const [branching, setBranching] = useState(false);

  const isSample = story.storageSource === "sample";

  const chapterMap = useMemo(
    () => new Map(story.chapters.map((c) => [c.id, c])),
    [story.chapters]
  );

  const orderedPath: StoryChapter[] = useMemo(() => {
    const resolved = story.activePath
      .map((id) => chapterMap.get(id))
      .filter((c): c is StoryChapter => Boolean(c));
    return resolved.length > 0 ? resolved : story.chapters;
  }, [story.activePath, story.chapters, chapterMap]);

  const tailChapter = orderedPath[orderedPath.length - 1];

  const selectBranchChapter = async (targetId: string) => {
    const lineage: string[] = [];
    let cursor = chapterMap.get(targetId);
    while (cursor) {
      lineage.unshift(cursor.id);
      cursor = cursor.parentChapterId ? chapterMap.get(cursor.parentChapterId) : undefined;
    }
    setStory((prev) => ({ ...prev, activePath: lineage }));
    if (!isSample) {
      await fetch(`/api/stories/${story.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activePath: lineage }),
      }).catch(() => {});
    }
    setShowTree(false);
  };

  const toggleFavorite = async () => {
    if (isSample) {
      setRemixOpen(true);
      return;
    }
    const next = !story.isFavorite;
    setStory((prev) => ({ ...prev, isFavorite: next }));
    const res = await fetch(`/api/stories/${story.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: next }),
    });
    if (!res.ok) {
      setStory((prev) => ({ ...prev, isFavorite: !next }));
    }
  };

  const copyStoryText = async () => {
    const plain = orderedPath
      .map((ch) => `Chapter ${ch.chapterNumber}: ${ch.title}\n\n${ch.content}`)
      .join("\n\n---\n\n");
    await navigator.clipboard.writeText(`${story.title}\n\n${plain}`);
    setCopied(true);
    pushToast({ kind: "success", title: "Copied manuscript to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = async (opts: { choice?: BranchChoice; custom?: string }) => {
    if (!tailChapter) return;
    if (isSample) {
      pushToast({
        kind: "info",
        title: "Remix to branch!",
        description: "Showcase stories are read-only. Click Remix to fork your own edition.",
      });
      setRemixOpen(true);
      return;
    }

    setBranching(true);
    try {
      const res = await fetch(`/api/stories/${story.id}/continue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentChapterId: tailChapter.id,
          choiceId: opts.choice?.id,
          branchLabel: opts.choice?.label,
          customDirection: opts.custom?.trim() || undefined,
          toneShift: toneShift || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate chapter.");

      setStory(data.story);
      setFreshChapterId(data.newChapter?.id || null);
      setCustomDirection("");
      pushToast({
        kind: "success",
        title: `Chapter ${data.newChapter.chapterNumber} forged`,
        description: data.newChapter.title,
      });

      setTimeout(() => {
        const el = document.getElementById(`chapter-${data.newChapter.id}`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err) {
      pushToast({
        kind: "error",
        title: "Branching failed",
        description: err instanceof Error ? err.message : "Try again.",
      });
    } finally {
      setBranching(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Sticky Reader Toolbar */}
      <div className="no-print glass-panel sticky top-20 z-30 mb-8 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push("/library")}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-stone-300 transition hover:bg-white/10 hover:text-stone-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Library
          </button>
          <span className="hidden h-4 w-px bg-white/10 sm:inline-block" />
          <button
            onClick={() => setShowTree((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/25 bg-violet-500/10 px-2.5 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Branches ({story.chapters.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setFontScale((s) => (s === "normal" ? "large" : "normal"))}
            className="rounded-xl p-2 text-stone-300 transition hover:bg-white/10"
            title="Toggle text size"
            aria-label="Toggle text size"
          >
            <Type className="h-4 w-4" />
          </button>
          <button
            onClick={toggleFavorite}
            className="rounded-xl p-2 text-stone-300 transition hover:bg-white/10"
            title={story.isFavorite ? "Unfavorite" : "Favorite"}
            aria-label="Toggle favorite"
          >
            <Heart className={`h-4 w-4 ${story.isFavorite ? "fill-rose-400 text-rose-400" : ""}`} />
          </button>
          <button
            onClick={() => setRemixOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-stone-200 transition hover:border-violet-400/35 hover:text-violet-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Remix</span>
          </button>
          <button
            onClick={copyStoryText}
            className="rounded-xl p-2 text-stone-300 transition hover:bg-white/10"
            title="Copy text"
            aria-label="Copy story text"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
          <a
            href={`/api/stories/${story.id}/export`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-stone-200 transition hover:border-amber-400/35 hover:text-amber-200"
            title="Download Markdown"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">.md</span>
          </a>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/30 transition hover:bg-amber-400/25"
            title="Print or Save as PDF"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </div>

      {/* Collapsible Branch Tree Map */}
      <AnimatePresence>
        {showTree && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="no-print mb-8 overflow-hidden"
          >
            <SpotlightCard className="p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-100">
                <GitBranch className="h-4 w-4 text-violet-300" />
                Narrative Branch Map
              </h2>
              <div className="space-y-2">
                {story.chapters.map((ch) => {
                  const inActivePath = story.activePath.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => selectBranchChapter(ch.id)}
                      style={{ marginLeft: `${Math.min(ch.chapterNumber - 1, 5) * 20}px` }}
                      className={`flex w-[calc(100%-20px)] max-w-xl items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        inActivePath
                          ? "border-amber-400/40 bg-amber-400/12 text-amber-100"
                          : "border-white/10 bg-white/[0.03] text-stone-400 hover:border-white/25 hover:text-stone-200"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">
                          Ch. {ch.chapterNumber}: {ch.title}
                        </p>
                        {ch.branchLabel && (
                          <p className="mt-0.5 truncate text-[10px] opacity-80">
                            ↳ &ldquo;{ch.branchLabel}&rdquo;
                          </p>
                        )}
                      </div>
                      <span className="ml-3 shrink-0 font-mono text-[10px] opacity-75">
                        {ch.wordCount}w
                      </span>
                    </button>
                  );
                })}
              </div>
            </SpotlightCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Manuscript Container */}
      <article className="print-container glass-panel mx-auto max-w-3xl rounded-3xl px-6 py-10 shadow-2xl sm:px-12 sm:py-14">
        {/* Title Header */}
        <header className="mb-12 border-b border-white/[0.09] pb-10 text-center">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <span
              className="rounded-full px-3 py-1 text-[11px] font-semibold"
              style={{
                backgroundColor: `${story.coverAccent}22`,
                color: story.coverAccent,
              }}
            >
              {story.genre}
            </span>
            <span className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] text-stone-300">
              {story.tone}
            </span>
            <span className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] text-stone-400">
              {story.config.pov}
            </span>
          </div>

          <h1 className="font-serif text-4xl leading-tight text-stone-50 sm:text-6xl">
            {story.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-serif text-lg italic leading-relaxed text-stone-300 sm:text-xl">
            {story.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] text-stone-500">
            <span>By {story.authorName}</span>
            <span>·</span>
            <span>{orderedPath.length} chapter{orderedPath.length === 1 ? "" : "s"}</span>
            <span>·</span>
            <span>{story.totalWordCount.toLocaleString()} words</span>
            <span>·</span>
            <span>~{estimateReadingTime(orderedPath.map((c) => c.content).join(" "))} min read</span>
          </div>

          {story.remixedFromTitle && (
            <p className="mt-3 text-xs text-violet-300">
              Remixed from &ldquo;{story.remixedFromTitle}&rdquo;
            </p>
          )}
        </header>

        {/* Chapters */}
        <div className={fontScale === "large" ? "text-[1.08rem]" : ""}>
          {orderedPath.map((chapter, idx) => (
            <section
              key={chapter.id}
              id={`chapter-${chapter.id}`}
              className={idx > 0 ? "mt-16 border-t border-white/[0.08] pt-14" : ""}
            >
              <div className="mb-8 text-center">
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber-300/85">
                  Chapter {chapter.chapterNumber}
                </p>
                <h2 className="mt-2 font-serif text-3xl text-stone-100 sm:text-4xl">
                  {chapter.title}
                </h2>
                {chapter.branchLabel && (
                  <p className="mt-2 text-xs italic text-violet-300/90">
                    Chosen path: &ldquo;{chapter.branchLabel}&rdquo;
                  </p>
                )}
              </div>

              <InkReveal
                text={chapter.content}
                animate={freshChapterId === chapter.id}
                onComplete={() => setFreshChapterId(null)}
              />

              <div className="no-print mt-6 flex items-center justify-between text-[10px] font-mono text-stone-500">
                <span>{chapter.wordCount} words</span>
                <span>{chapter.provider}</span>
              </div>
            </section>
          ))}
        </div>

        {/* Interactive Continuation / Branching Footer */}
        {tailChapter && (
          <section className="no-print mt-14 border-t border-white/[0.1] pt-10">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Continue the Story
                </p>
                <h3 className="mt-1 font-serif text-2xl text-stone-50">
                  Where does Chapter {tailChapter.chapterNumber + 1} lead?
                </h3>
              </div>

              <select
                value={toneShift}
                onChange={(e) => setToneShift(e.target.value as StoryTone | "")}
                className="w-fit rounded-xl border border-white/10 bg-[#08070d] px-3 py-1.5 text-xs text-stone-300 focus:border-amber-400/45 focus:outline-none"
              >
                <option value="">Keep tone ({story.tone})</option>
                {TONES.map((t) => (
                  <option key={t} value={t}>Shift tone: {t}</option>
                ))}
              </select>
            </div>

            {isSample && (
              <div className="mb-4 rounded-2xl border border-violet-400/25 bg-violet-500/10 px-4 py-3 text-xs text-violet-100">
                This is a curated showcase story. Click any choice or{" "}
                <button
                  onClick={() => setRemixOpen(true)}
                  className="font-semibold underline hover:text-amber-200"
                >
                  Remix it
                </button>{" "}
                to branch your own editable edition!
              </div>
            )}

            {/* Choice Cards */}
            <div className="grid gap-3">
              {tailChapter.choices.map((choice) => (
                <motion.button
                  key={choice.id}
                  disabled={branching}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleContinue({ choice })}
                  className="group flex w-full items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-amber-400/40 hover:bg-amber-400/[0.06] disabled:opacity-60"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-stone-100 group-hover:text-amber-200">
                        {choice.label}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${MOOD_STYLES[choice.mood]}`}
                      >
                        {choice.mood}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-stone-400">
                      {choice.description}
                    </p>
                  </div>
                  <GitBranch className="mt-1 h-4 w-4 shrink-0 text-stone-500 transition group-hover:text-amber-300" />
                </motion.button>
              ))}
            </div>

            {/* Custom Plot Direction */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customDirection.trim()) return;
                handleContinue({ custom: customDirection });
              }}
              className="mt-5 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                value={customDirection}
                onChange={(e) => setCustomDirection(e.target.value)}
                disabled={branching}
                placeholder="Or write your own twist for the next chapter..."
                className="flex-1 rounded-2xl border border-white/10 bg-[#08070d]/90 px-4 py-3 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400/45 focus:outline-none"
              />
              <button
                type="submit"
                disabled={branching || !customDirection.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-violet-500 px-5 py-3 text-xs font-semibold text-stone-950 transition hover:brightness-110 disabled:opacity-50"
              >
                {branching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Writing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Branch Custom
                  </>
                )}
              </button>
            </form>
          </section>
        )}
      </article>

      {/* Bottom quick link */}
      <div className="no-print mt-8 flex justify-center">
        <Link
          href="/studio"
          className="text-xs text-stone-400 transition hover:text-amber-300"
        >
          ← Start another story in the Studio
        </Link>
      </div>

      <RemixModal story={story} open={remixOpen} onClose={() => setRemixOpen(false)} />
    </div>
  );
}
