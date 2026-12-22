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
  Shuffle,
  Type,
} from "lucide-react";
import { TONES } from "@/lib/validation";
import type { BranchChoice, StoryChapter, StoryDocument, StoryTone } from "@/lib/types";
import { InkReveal } from "@/components/InkReveal";
import { RemixModal } from "@/components/RemixModal";
import { useToast } from "@/components/Toast";
import { estimateReadingTime } from "@/lib/utils";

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
    pushToast({ kind: "success", title: "Copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = async (opts: { choice?: BranchChoice; custom?: string }) => {
    if (!tailChapter) return;
    if (isSample) {
      pushToast({
        kind: "info",
        title: "Remix to branch",
        description: "Sample stories are read-only. Create a remix to add chapters.",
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
      if (!res.ok) throw new Error(data.error || "Failed to generate chapter");

      setStory(data.story);
      setFreshChapterId(data.newChapter?.id || null);
      setCustomDirection("");
      pushToast({
        kind: "success",
        title: `Chapter ${data.newChapter.chapterNumber} added`,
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
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Reader toolbar */}
      <div className="no-print sticky top-16 z-30 mb-8 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(239,233,222,0.08)] bg-[#1c1a18] px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => router.push("/library")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Library
          </button>
          <span className="h-4 w-px bg-[rgba(239,233,222,0.08)]" />
          <button
            onClick={() => setShowTree((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors ${
              showTree
                ? "bg-[#262421] text-[#efe9de]"
                : "text-[#aaa398] hover:bg-[#262421] hover:text-[#efe9de]"
            }`}
          >
            <GitBranch className="h-4 w-4" strokeWidth={1.5} />
            <span className="tabular-nums">Branches ({story.chapters.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setFontScale((s) => (s === "normal" ? "large" : "normal"))}
            className="rounded-lg p-2 text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
            title="Toggle text size"
            aria-label="Toggle text size"
          >
            <Type className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            onClick={toggleFavorite}
            className="rounded-lg p-2 text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
            title={story.isFavorite ? "Remove favorite" : "Favorite"}
            aria-label="Toggle favorite"
          >
            <Heart
              className={`h-4 w-4 ${story.isFavorite ? "fill-[#d99a3e] text-[#d99a3e]" : ""}`}
              strokeWidth={1.5}
            />
          </button>
          <button
            onClick={() => setRemixOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
          >
            <Shuffle className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Remix</span>
          </button>
          <button
            onClick={copyStoryText}
            className="rounded-lg p-2 text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
            title="Copy text"
            aria-label="Copy story text"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#4cc38a]" strokeWidth={1.5} />
            ) : (
              <Copy className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <a
            href={`/api/stories/${story.id}/export`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
            title="Download Markdown"
          >
            <Download className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Markdown</span>
          </a>
          <button
            onClick={() => window.print()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#efe9de] px-3 text-xs font-medium text-[#161513] transition-colors hover:bg-[#e3dacb]"
            title="Print or save as PDF"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </div>

      {/* Collapsible branch map */}
      <AnimatePresence>
        {showTree && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="no-print surface-card mb-8 rounded-xl p-5"
          >
            <h2 className="mb-3 text-sm font-medium text-[#efe9de]">Branch map</h2>
            <div className="space-y-1.5">
              {story.chapters.map((ch) => {
                const inActivePath = story.activePath.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => selectBranchChapter(ch.id)}
                    style={{ marginLeft: `${Math.min(ch.chapterNumber - 1, 5) * 16}px` }}
                    className={`flex w-[calc(100%-16px)] max-w-xl items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      inActivePath
                        ? "border-[#d99a3e] bg-[rgba(217,154,62,0.1)] text-[#efe9de]"
                        : "border-[rgba(239,233,222,0.08)] bg-[#161513] text-[#aaa398] hover:border-[rgba(239,233,222,0.16)] hover:text-[#efe9de]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-medium tabular-nums">
                        Ch. {String(ch.chapterNumber).padStart(2, "0")} — {ch.title}
                      </p>
                      {ch.branchLabel && (
                        <p className="mt-0.5 truncate text-[11px] text-[#8a847a]">
                          {ch.branchLabel}
                        </p>
                      )}
                    </div>
                    <span className="ml-3 shrink-0 font-mono text-[11px] tabular-nums text-[#8a847a]">
                      {ch.wordCount} w
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manuscript folio (moment) */}
      <article className="print-container surface-card mx-auto max-w-3xl rounded-2xl px-6 py-10 sm:px-14 sm:py-14">
        <header className="mb-12 border-b border-[rgba(239,233,222,0.08)] pb-10 text-center">
          <p className="font-mono text-xs text-[#d99a3e]">
            {story.genre} · {story.tone} · {story.config.pov}
          </p>

          <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-[-0.015em] text-[#efe9de] sm:text-5xl">
            {story.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#aaa398]">
            {story.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-[#8a847a]">
            <span>{story.authorName}</span>
            <span>·</span>
            <span>{orderedPath.length} ch</span>
            <span>·</span>
            <span>{story.totalWordCount.toLocaleString()} words</span>
            <span>·</span>
            <span>
              {estimateReadingTime(orderedPath.map((c) => c.content).join(" "))} min read
            </span>
          </div>

          {story.remixedFromTitle && (
            <p className="mt-3 text-xs text-[#8a847a]">
              Remixed from {story.remixedFromTitle}
            </p>
          )}
        </header>

        <div className={fontScale === "large" ? "text-[1.06rem]" : ""}>
          {orderedPath.map((chapter, idx) => (
            <section
              key={chapter.id}
              id={`chapter-${chapter.id}`}
              className={
                idx > 0 ? "mt-16 border-t border-[rgba(239,233,222,0.08)] pt-14" : ""
              }
            >
              <div className="mb-8 text-center">
                <p className="font-mono text-xs tabular-nums text-[#d99a3e]">
                  Chapter {String(chapter.chapterNumber).padStart(2, "0")}
                </p>
                <h2 className="mt-2 font-serif text-3xl text-[#efe9de] sm:text-4xl">
                  {chapter.title}
                </h2>
                {chapter.branchLabel && (
                  <p className="mt-2 text-xs text-[#8a847a]">
                    Choice: {chapter.branchLabel}
                  </p>
                )}
              </div>

              <InkReveal
                text={chapter.content}
                animate={freshChapterId === chapter.id}
                onComplete={() => setFreshChapterId(null)}
              />

              <div className="no-print mt-8 flex items-center justify-between border-t border-[rgba(239,233,222,0.06)] pt-3 font-mono text-[11px] tabular-nums text-[#8a847a]">
                <span>{chapter.wordCount} words</span>
                <span>{chapter.provider}</span>
              </div>
            </section>
          ))}
        </div>

        {/* Continuation / branching */}
        {tailChapter && (
          <section className="no-print mt-14 border-t border-[rgba(239,233,222,0.1)] pt-10">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-xs tabular-nums text-[#d99a3e]">
                  Chapter {String(tailChapter.chapterNumber + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 font-serif text-2xl text-[#efe9de]">
                  Continue the story
                </h3>
              </div>

              <select
                value={toneShift}
                onChange={(e) => setToneShift(e.target.value as StoryTone | "")}
                className="h-9 w-fit rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3 text-xs text-[#efe9de] focus:border-[#d99a3e] focus:outline-none"
              >
                <option value="">Keep tone ({story.tone})</option>
                {TONES.map((t) => (
                  <option key={t} value={t}>Shift tone: {t}</option>
                ))}
              </select>
            </div>

            {isSample && (
              <p className="mb-4 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-4 py-2.5 text-xs text-[#aaa398]">
                This sample story is read-only. Select a path or{" "}
                <button
                  onClick={() => setRemixOpen(true)}
                  className="text-[#d99a3e] underline underline-offset-2 hover:text-[#e3aa52]"
                >
                  remix it
                </button>{" "}
                to create an editable branch.
              </p>
            )}

            <div className="space-y-2.5">
              {tailChapter.choices.map((choice, idx) => (
                <button
                  key={choice.id}
                  disabled={branching}
                  onClick={() => handleContinue({ choice })}
                  className="group flex w-full items-start gap-4 rounded-xl border border-[rgba(239,233,222,0.08)] bg-[#161513] p-4 text-left transition-colors hover:border-[#d99a3e] hover:bg-[#262421] disabled:opacity-60"
                >
                  <span className="pt-0.5 font-mono text-xs tabular-nums text-[#d99a3e]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-[#efe9de]">
                        {choice.label}
                      </span>
                      <span className="font-mono text-[11px] capitalize text-[#8a847a]">
                        {choice.mood}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#aaa398]">
                      {choice.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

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
                placeholder="Write a custom direction for the next chapter"
                className="h-10 flex-1 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3.5 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
              />
              <button
                type="submit"
                disabled={branching || !customDirection.trim()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#d99a3e] px-5 text-sm font-medium text-[#161513] transition-colors hover:bg-[#e3aa52] disabled:opacity-50"
              >
                {branching && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />}
                {branching ? "Drafting" : "Branch"}
              </button>
            </form>
          </section>
        )}
      </article>

      <div className="no-print mt-8 flex justify-center">
        <Link
          href="/studio"
          className="text-xs text-[#8a847a] transition-colors hover:text-[#efe9de]"
        >
          Back to studio
        </Link>
      </div>

      <RemixModal story={story} open={remixOpen} onClose={() => setRemixOpen(false)} />
    </div>
  );
}
